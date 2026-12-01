<?php

namespace App\Services;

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
        return $this->orders->create($data);
    }

    /** C3: обновление заявки; null означает, что строка уже удалена. */
    public function update(int $repairOrderId, array $data): ?array
    {
        return $this->orders->update($repairOrderId, $data);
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
                    if ($this->orders->markIssued($repairOrderId) === 0) {
                        throw new \RuntimeException('repair_order_not_found');
                    }

                    $this->orders->addPerformedWork($repairOrderId, $data);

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
        return $this->orders->delete($repairOrderId);
    }

    /** E5: добавить работу и вернуть обновлённую заявку. */
    public function addWork(int $repairOrderId, array $data): ?array
    {
        $this->orders->addPerformedWork($repairOrderId, $data);

        return $this->orders->find($repairOrderId);
    }

    /** E5: заменить работу по старому ключу. */
    public function replaceWork(int $repairOrderId, int $oldWorkTypeId, array $data): ?array
    {
        if (! $this->orders->replacePerformedWork($repairOrderId, $oldWorkTypeId, $data)) {
            return null;
        }

        return $this->orders->find($repairOrderId);
    }

    public function deleteWork(int $repairOrderId, int $workTypeId): bool
    {
        return $this->orders->deletePerformedWork($repairOrderId, $workTypeId);
    }

    /** E5: добавить запчасть и вернуть обновлённую заявку. */
    public function addPart(int $repairOrderId, array $data): ?array
    {
        $this->orders->addInstalledPart($repairOrderId, $data);

        return $this->orders->find($repairOrderId);
    }

    public function replacePart(int $repairOrderId, int $oldPartId, array $data): ?array
    {
        if (! $this->orders->replaceInstalledPart($repairOrderId, $oldPartId, $data)) {
            return null;
        }

        return $this->orders->find($repairOrderId);
    }

    public function deletePart(int $repairOrderId, int $partId): bool
    {
        return $this->orders->deleteInstalledPart($repairOrderId, $partId);
    }

    /** E5: добавить платёж и вернуть обновлённую заявку. */
    public function addPayment(int $repairOrderId, array $data): ?array
    {
        $this->orders->addPayment($repairOrderId, $data);

        return $this->orders->find($repairOrderId);
    }

    public function replacePayment(int $repairOrderId, int $paymentId, array $data): ?array
    {
        if (! $this->orders->replacePayment($repairOrderId, $paymentId, $data)) {
            return null;
        }

        return $this->orders->find($repairOrderId);
    }

    public function deletePayment(int $repairOrderId, int $paymentId): bool
    {
        return $this->orders->deletePayment($repairOrderId, $paymentId);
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
