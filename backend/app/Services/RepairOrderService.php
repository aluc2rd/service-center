<?php

namespace App\Services;

use App\Exceptions\OrderRuleException;
use App\Exceptions\PaymentRuleException;
use App\Repositories\RepairOrderRepository;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Бизнес-правила списка заявок: белый список сортировки,
 * нормализация фильтров и границы пагинации.
 */
class RepairOrderService
{
    public const DEFAULT_PER_PAGE = 15;

    public const MAX_PER_PAGE = 100;

    /**
     * Белый список сортировки: параметр из запроса -> выражение в SQL.
     * В ORDER BY попадает только значение из этой карты, поэтому
     * sort=received_at; DROP TABLE repair_order безопасен: ключа нет —
     * берётся значение по умолчанию.
     */
    public const SORTABLE = [
        'repair_order_id' => 'ro.repair_order_id',
        'received_at' => 'ro.received_at',
        'client_last_name' => 'c.last_name',
        'status_name' => 'rs.name',
        'planned_ready_on' => 'ro.planned_ready_on',
        'device_model' => 'dm.name',
        'device_type' => 'dt.name',
        'claimed_defect' => 'ro.claimed_defect',
        'accepted_employee' => "TRIM(acc.last_name || ' ' || acc.first_name)",
    ];

    public const DEFAULT_SORT = 'ro.received_at';

    public const SUBMISSION_METHODS = ['онлайн', 'в пункте', 'курьер'];

    public const FINAL_PAYMENT_STATUS = 'Готова к выдаче';

    public const ISSUED_STATUS = 'Выдана';

    public const CANCELLED_STATUS = 'Отменена';

    public const IN_PROGRESS_STATUS = 'В ремонте';

    public function __construct(private readonly RepairOrderRepository $orders)
    {
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array{data: array<int, array<string, mixed>>, meta: array<string, int>}
     */
    public function list(array $filters): array
    {
        $page = max(1, (int) ($filters['page'] ?? 1));
        $perPage = (int) ($filters['per_page'] ?? self::DEFAULT_PER_PAGE);
        $perPage = min(max($perPage, 1), self::MAX_PER_PAGE);

        return $this->orders->paginate(
            $this->normalizeFilters($filters),
            $this->sortColumn($filters['sort'] ?? null),
            $this->sortDirection($filters['order'] ?? null),
            $page,
            $perPage,
        );
    }

    /** C2: создание заявки; ключ возвращается через RETURNING. */
    public function create(array $data): array
    {
        $deviceId = (int) $data['device_id'];

        if ($this->orders->deviceHasActiveOrder($deviceId)) {
            throw new OrderRuleException(
                'device_has_active_order',
                'По этому устройству уже есть активная заявка. Добавить новую можно только после выдачи или отмены.'
            );
        }

        if (empty($data['primary_order_id'])) {
            $warrantyOrderId = $this->orders->latestWarrantyOrderForDevice($deviceId);
            $data['primary_order_id'] = $warrantyOrderId;
        }

        $targetStatus = $this->orders->statusName((int) $data['request_status_id']);

        if ($targetStatus === self::ISSUED_STATUS) {
            throw new OrderRuleException(
                'issued_requires_payment',
                'Статус «Выдана» можно установить только после полной оплаты заявки.'
            );
        }

        $this->assertInProgressAssignment($targetStatus, $data);

        return $this->orders->create($data);
    }

    /** C3: обновление заявки; null означает, что строка уже удалена. */
    public function update(int $repairOrderId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $data): ?array {
            $context = $this->orders->lockOrderContext($repairOrderId);

            if ($context === null) {
                return null;
            }

            $this->assertOrderEditable($context);

            $deviceId = (int) $data['device_id'];

            if ($this->orders->deviceHasActiveOrder($deviceId, $repairOrderId)) {
                throw new OrderRuleException(
                    'device_has_active_order',
                    'По этому устройству уже есть другая активная заявка. '
                    . 'Добавить новую можно только после выдачи или отмены.'
                );
            }

            if (empty($data['primary_order_id'])) {
                $data['primary_order_id'] = $this->orders->latestWarrantyOrderForDevice($deviceId, $repairOrderId);
            }

            $targetStatus = $this->orders->statusName((int) $data['request_status_id']);

            if ($targetStatus === self::ISSUED_STATUS) {
                $this->assertCanIssue($context);
            }

            $this->assertInProgressAssignment($targetStatus, $data);

            return $this->orders->update($repairOrderId, $data);
        });
    }

    /**
     * Шаг 5: одна транзакция — перевести заявку в «Выдана» и добавить работу.
     * Если INSERT работы падает, UPDATE статуса откатывается.
     * 40001/40P01 повторяем не более 3 раз с паузой.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>|null
     */
    public function issueWithWork(int $repairOrderId, array $data): ?array
    {
        for ($attempt = 1; $attempt <= 3; $attempt++) {
            try {
                return DB::transaction(function () use ($repairOrderId, $data): ?array {
                    $before = $this->orders->lockOrderContext($repairOrderId);

                    if ($before === null) {
                        throw new \RuntimeException('repair_order_not_found');
                    }

                    $this->assertOrderEditable($before);

                    if ($this->orders->markIssued($repairOrderId) === 0) {
                        throw new \RuntimeException('repair_order_not_found');
                    }

                    $this->orders->addPerformedWork($repairOrderId, $data);

                    $after = $this->orders->lockOrderContext($repairOrderId);
                    if ($after !== null) {
                        $this->assertCanIssue($after);
                    }

                    return $this->orders->find($repairOrderId);
                });
            } catch (QueryException $e) {
                $sqlState = (string) ($e->errorInfo[0] ?? '');

                if (in_array($sqlState, ['40001', '40P01'], true) && $attempt < 3) {
                    usleep(100000 * $attempt);
                    continue;
                }

                throw $e;
            }
        }

        throw new \RuntimeException('Транзакция не выполнена после повторных попыток');
    }

    /** C4: связанные строки для диалога подтверждения. */
    public function deleteCounts(int $repairOrderId): array
    {
        return $this->orders->deleteCounts($repairOrderId);
    }

    /** C4: удаление по ключу; false — строка уже удалена. */
    public function delete(int $repairOrderId): bool
    {
        return DB::transaction(function () use ($repairOrderId): bool {
            $context = $this->orders->lockOrderContext($repairOrderId);

            if ($context === null) {
                return false;
            }

            if (! in_array($context->status_name, [self::ISSUED_STATUS, self::CANCELLED_STATUS], true)) {
                throw new OrderRuleException(
                    'delete_forbidden_status',
                    'Удалять можно только заявки в статусах «Выдана» и «Отменена».'
                );
            }

            return $this->orders->delete($repairOrderId);
        });
    }

    /** E5: добавить работу и вернуть обновлённую заявку. */
    public function addWork(int $repairOrderId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $data): ?array {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));
            $data = $this->withWarrantyWorkPrice($repairOrderId, $data);
            $this->orders->addPerformedWork($repairOrderId, $data);

            return $this->orders->find($repairOrderId);
        });
    }

    /** E5: заменить работу по старому ключу. */
    public function replaceWork(int $repairOrderId, int $oldWorkTypeId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $oldWorkTypeId, $data): ?array {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));
            $data = $this->withWarrantyWorkPrice($repairOrderId, $data);

            if (! $this->orders->replacePerformedWork($repairOrderId, $oldWorkTypeId, $data)) {
                return null;
            }

            return $this->orders->find($repairOrderId);
        });
    }

    public function deleteWork(int $repairOrderId, int $workTypeId): bool
    {
        return DB::transaction(function () use ($repairOrderId, $workTypeId): bool {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));

            return $this->orders->deletePerformedWork($repairOrderId, $workTypeId);
        });
    }

    /** E5: добавить запчасть и вернуть обновлённую заявку. */
    public function addPart(int $repairOrderId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $data): ?array {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));
            $data = $this->withWarrantyPartPrice($repairOrderId, $data);
            $this->orders->addInstalledPart($repairOrderId, $data);

            return $this->orders->find($repairOrderId);
        });
    }

    public function replacePart(int $repairOrderId, int $oldPartId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $oldPartId, $data): ?array {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));
            $data = $this->withWarrantyPartPrice($repairOrderId, $data);

            if (! $this->orders->replaceInstalledPart($repairOrderId, $oldPartId, $data)) {
                return null;
            }

            return $this->orders->find($repairOrderId);
        });
    }

    public function deletePart(int $repairOrderId, int $partId): bool
    {
        return DB::transaction(function () use ($repairOrderId, $partId): bool {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));

            return $this->orders->deleteInstalledPart($repairOrderId, $partId);
        });
    }

    /** E5: добавить платёж и вернуть обновлённую заявку. */
    public function addPayment(int $repairOrderId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $data): ?array {
            $context = $this->orders->lockPaymentContext($repairOrderId);

            if ($context === null) {
                throw new PaymentRuleException(
                    'repair_order_not_found',
                    'Заявка не найдена.'
                );
            }

            $this->assertOrderEditable($context);
            $this->assertPaymentRules($context, $data, (float) $context->remaining);

            $this->orders->addPayment($repairOrderId, $data);

            return $this->orders->find($repairOrderId);
        });
    }

    public function replacePayment(int $repairOrderId, int $paymentId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $paymentId, $data): ?array {
            $context = $this->orders->lockPaymentContext($repairOrderId);

            if ($context === null) {
                return null;
            }

            $oldPayment = $this->orders->findPayment($repairOrderId, $paymentId);

            if ($oldPayment === null) {
                return null;
            }

            $this->assertOrderEditable($context);
            $available = (float) $context->remaining + (float) $oldPayment->amount;
            $this->assertPaymentRules($context, $data, $available);

            if (! $this->orders->replacePayment($repairOrderId, $paymentId, $data)) {
                return null;
            }

            return $this->orders->find($repairOrderId);
        });
    }

    private function requireOrderContext(int $repairOrderId): object
    {
        $context = $this->orders->lockOrderContext($repairOrderId);

        if ($context === null) {
            throw new OrderRuleException('repair_order_not_found', 'Заявка не найдена.');
        }

        return $context;
    }

    private function withWarrantyWorkPrice(int $repairOrderId, array $data): array
    {
        if (empty($data['warranty_voided']) && $this->orders->warrantyWorkActive(
            $repairOrderId,
            (int) $data['work_type_id'],
            (string) $data['performed_on'],
        )) {
            $data['price_at_work'] = 0;
        }

        return $data;
    }

    private function withWarrantyPartPrice(int $repairOrderId, array $data): array
    {
        if (empty($data['warranty_voided']) && $this->orders->warrantyPartActive(
            $repairOrderId,
            (int) $data['part_id'],
            (string) $data['installed_on'],
        )) {
            $data['price_at_install'] = 0;
        }

        return $data;
    }

    public function warrantyCandidates(int $deviceId, ?int $excludeOrderId = null): array
    {
        return $this->orders->warrantyCandidates($deviceId, $excludeOrderId);
    }

    public function warrantyCoverage(int $primaryOrderId): ?array
    {
        return $this->orders->find($primaryOrderId, true);
    }

    private function assertOrderEditable(object $context): void
    {
        if (in_array($context->status_name, [self::ISSUED_STATUS, self::CANCELLED_STATUS], true)) {
            throw new OrderRuleException(
                'order_locked',
                "Заявка в статусе «{$context->status_name}» закрыта: изменения запрещены."
            );
        }
    }

    private function assertCanIssue(object $context): void
    {
        $total = round((float) $context->total, 2);
        $paid = round((float) $context->paid - (float) ($context->refunded ?? 0), 2);
        $warrantyActive = (bool) ($context->warranty_active ?? false);

        if ($total <= 0 && ! $warrantyActive) {
            throw new OrderRuleException(
                'issued_requires_payment',
                'Статус «Выдана» можно установить только после добавления работ или запчастей.'
            );
        }

        if ($paid + 0.001 < $total) {
            throw new OrderRuleException(
                'issued_requires_payment',
                'Статус «Выдана» можно установить только после полной оплаты заявки.'
            );
        }

        if ($paid > $total + 0.001) {
            throw new OrderRuleException(
                'issued_requires_refund',
                'Сначала оформите возврат переплаты по заявке.'
            );
        }
    }

    private function assertInProgressAssignment(string $statusName, array $data): void
    {
        if ($statusName === self::IN_PROGRESS_STATUS && empty($data['assigned_employee_id'])) {
            throw new OrderRuleException(
                'in_progress_requires_assignee',
                'Для статуса «В ремонте» выберите исполнителя.'
            );
        }
    }

    private function assertPaymentRules(object $context, array $data, float $available): void
    {        $amount = round((float) $data['amount'], 2);
        $available = round($available, 2);

        if ($available < -0.001) {
            throw new PaymentRuleException(
                'payment_refund_required',
                'По заявке образовалась переплата. Сначала оформите возврат средств.'
            );
        }

        if ($amount > $available + 0.001) {
            throw new PaymentRuleException(
                'payment_exceeds_remaining',
                'Сумма платежа не может превышать остаток к оплате: '.number_format($available, 2, '.', ' ').' ₽.'
            );
        }

        if ($data['purpose'] === 'окончательный расчёт'
            && $context->status_name !== self::FINAL_PAYMENT_STATUS) {
            throw new PaymentRuleException(
                'payment_final_status',
                'Окончательный расчёт доступен только для заявки в статусе «Готова к выдаче».'
            );
        }
    }

    public function deletePayment(int $repairOrderId, int $paymentId): bool
    {
        return DB::transaction(function () use ($repairOrderId, $paymentId): bool {
            $this->assertOrderEditable($this->requireOrderContext($repairOrderId));

            return $this->orders->deletePayment($repairOrderId, $paymentId);
        });
    }

    /** Возврат средств при переплате после изменения состава заявки. */
    public function addRefund(int $repairOrderId, array $data): ?array
    {
        return DB::transaction(function () use ($repairOrderId, $data): ?array {
            $context = $this->orders->lockPaymentContext($repairOrderId);

            if ($context === null) {
                throw new PaymentRuleException(
                    'repair_order_not_found',
                    'Заявка не найдена.'
                );
            }

            $this->assertOrderEditable($context);

            $total = round((float) $context->total, 2);
            $paid = round((float) $context->paid, 2);
            $refunded = round((float) $context->refunded, 2);
            $refundDue = round(max($paid - $refunded - $total, 0), 2);
            $amount = round((float) $data['amount'], 2);

            if ($amount > $refundDue + 0.001) {
                throw new PaymentRuleException(
                    'refund_exceeds_overpayment',
                    'Сумма возврата не может превышать переплату: '
                    . number_format($refundDue, 2, '.', ' ') . ' ₽.'
                );
            }

            $this->orders->addRefund($repairOrderId, $data);

            return $this->orders->find($repairOrderId);
        });
    }

    /** @return array<string, mixed>|null */
    public function find(int $repairOrderId): ?array
    {
        return $this->orders->find($repairOrderId);
    }

    /**
     * Агрегаты для экрана статистики.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function stats(array $filters): array
    {
        $from = $filters['received_from'] ?? null;
        $to = $filters['received_to'] ?? null;

        return $this->orders->stats(
            is_string($from) ? $from : null,
            is_string($to) ? $to : null,
        );
    }
    public function sortColumn(?string $sort): string
    {
        return self::SORTABLE[$sort] ?? self::DEFAULT_SORT;
    }

    public function sortDirection(?string $order): string
    {
        $direction = strtolower((string) $order);

        return in_array($direction, ['asc', 'desc'], true) ? $direction : 'desc';
    }

    /**
     * Приводим входные данные к виду, который ждёт репозиторий:
     * пустые строки превращаются в null, числа — в int.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    private function normalizeFilters(array $filters): array
    {
        $search = isset($filters['search']) ? trim((string) $filters['search']) : '';

        return [
            'search' => $search === '' ? null : $search,
            'status_id' => isset($filters['status_id']) ? (int) $filters['status_id'] : null,
            'device_type_id' => isset($filters['device_type_id']) ? (int) $filters['device_type_id'] : null,
            'submission_method' => $filters['submission_method'] ?? null,
            'received_from' => $filters['received_from'] ?? null,
            'received_to' => $filters['received_to'] ?? null,
        ];
    }
}
