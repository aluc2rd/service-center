<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/**
 * Запросы по заявкам на ремонт.
 *
 * Правила:
 *  - значения из запроса передаются только через bindings (?);
 *  - список столбцов перечислен явно, SELECT * не используется;
 *  - сортировка — только из белого списка SORTABLE;
 *  - связанные данные для списка берутся одним запросом через JOIN (без N+1).
 */
class RepairOrderRepository extends BaseRepository
{
    /** Общая часть FROM + JOIN для списка, count-запроса и карточки. */
    private function from(): string
    {
        return <<<'SQL'
            FROM repair_order ro
            JOIN client c            ON c.client_id = ro.client_id
            JOIN device d            ON d.device_id = ro.device_id
            JOIN device_model dm     ON dm.device_model_id = d.device_model_id
            JOIN device_type dt      ON dt.device_type_id = dm.device_type_id
            JOIN request_status rs   ON rs.request_status_id = ro.request_status_id
            JOIN employee acc        ON acc.employee_id = ro.accepted_employee_id
            LEFT JOIN employee asg   ON asg.employee_id = ro.assigned_employee_id
            SQL;
    }

    /**
     * WHERE собирается из фиксированных фрагментов, параметры — в $bindings.
     *
     * @param  array<string, mixed>  $filters
     * @param  array<int, mixed>  $bindings
     */
    private function whereClause(array $filters, array &$bindings): string
    {
        $conditions = ['1 = 1'];

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $conditions[] = "(
                (c.last_name || ' ' || c.first_name || COALESCE(' ' || c.middle_name, '')) ILIKE ?
                OR d.serial_number ILIKE ?
                OR ro.claimed_defect ILIKE ?
            )";
            $like = '%' . $search . '%';
            $bindings[] = $like;
            $bindings[] = $like;
            $bindings[] = $like;
        }

        if (! empty($filters['status_id'])) {
            $conditions[] = 'ro.request_status_id = ?';
            $bindings[] = (int) $filters['status_id'];
        }

        if (! empty($filters['device_type_id'])) {
            $conditions[] = 'dt.device_type_id = ?';
            $bindings[] = (int) $filters['device_type_id'];
        }

        if (! empty($filters['submission_method'])) {
            $conditions[] = 'ro.submission_method = ?';
            $bindings[] = (string) $filters['submission_method'];
        }

        if (! empty($filters['received_from'])) {
            $conditions[] = 'ro.received_at >= (?::date)::timestamptz';
            $bindings[] = (string) $filters['received_from'];
        }

        if (! empty($filters['received_to'])) {
            $conditions[] = "ro.received_at < ((?::date) + INTERVAL '1 day')::timestamptz";
            $bindings[] = (string) $filters['received_to'];
        }

        return implode("\n              AND ", $conditions);
    }

    /**
     * Список заявок (сценарий С1) с фильтрацией, сортировкой и пагинацией в БД.
     *
     * @param  array<string, mixed>  $filters
     * @return array{data: array<int, array<string, mixed>>, meta: array<string, int>}
     */
    public function paginate(
        array $filters,
        string $sortColumn,
        string $sortDirection,
        int $page,
        int $perPage,
    ): array {
        $from = $this->from();
        $bindings = [];
        $where = $this->whereClause($filters, $bindings);

        $sql = <<<SQL
            SELECT ro.repair_order_id,
                   ro.received_at,
                   ro.submission_method,
                   ro.claimed_defect,
                   ro.planned_ready_on,
                   ro.issued_at,
                   ro.quality_rating,
                   ro.primary_order_id,
                   rs.request_status_id,
                   rs.name AS status_name,
                   c.client_id,
                   TRIM(c.last_name || ' ' || c.first_name || COALESCE(' ' || c.middle_name, '')) AS client_full_name,
                   c.phone AS client_phone,
                   d.serial_number,
                   dm.name AS device_model,
                   dt.name AS device_type,
                   TRIM(acc.last_name || ' ' || acc.first_name) AS accepted_employee,
                   TRIM(asg.last_name || ' ' || asg.first_name) AS assigned_employee
            {$from}
            WHERE {$where}
            ORDER BY {$sortColumn} {$sortDirection}, ro.repair_order_id DESC
            LIMIT ?::int OFFSET ?::int
            SQL;

        $rows = DB::select($sql, array_merge($bindings, [$perPage, ($page - 1) * $perPage]));

        $countSql = <<<SQL
            SELECT COUNT(*) AS total
            {$from}
            WHERE {$where}
            SQL;

        $total = (int) DB::selectOne($countSql, $bindings)->total;

        return [
            'data' => array_map(fn ($row) => $this->mapListItem($row), $rows),
            'meta' => $this->buildPaginationMeta($page, $perPage, $total),
        ];
    }

    /** Карточка заявки: основная строка + работы, запчасти, платежи, итоги. */
    /**
     * C2: INSERT с явным перечнем столбцов. Суррогатный repair_order_id
     * не передаётся; RETURNING возвращает его вместе с DEFAULT received_at.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function create(array $data): array
    {
        $row = DB::selectOne(
            'INSERT INTO repair_order
                (client_id, device_id, request_status_id, accepted_employee_id,
                 assigned_employee_id, primary_order_id, submission_method,
                 claimed_defect, intake_condition, planned_ready_on)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             RETURNING repair_order_id, received_at',
            [
                $data['client_id'],
                $data['device_id'],
                $data['request_status_id'],
                $data['accepted_employee_id'],
                $data['assigned_employee_id'] ?? null,
                $data['primary_order_id'] ?? null,
                $data['submission_method'],
                $data['claimed_defect'],
                $data['intake_condition'] ?? null,
                $data['planned_ready_on'] ?? null,
            ]
        );

        return [
            'id' => (int) $row->repair_order_id,
            'number' => (int) $row->repair_order_id,
            'received_at' => $this->dateTime($row->received_at),
        ];
    }

    /**
     * C3: UPDATE по первичному ключу. Возвращает null, если затронуто
     * 0 строк (запись уже удалена); это не ошибка драйвера.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>|null
     */
    public function update(int $repairOrderId, array $data): ?array
    {
        $affected = DB::update(
            'UPDATE repair_order
             SET client_id = ?, device_id = ?, request_status_id = ?,
                 accepted_employee_id = ?, assigned_employee_id = ?, primary_order_id = ?,
                 submission_method = ?, claimed_defect = ?, intake_condition = ?,
                 planned_ready_on = ?, diagnostics_result = ?, issued_at = ?, quality_rating = ?
             WHERE repair_order_id = ?',
            [
                $data['client_id'],
                $data['device_id'],
                $data['request_status_id'],
                $data['accepted_employee_id'],
                $data['assigned_employee_id'] ?? null,
                $data['primary_order_id'] ?? null,
                $data['submission_method'],
                $data['claimed_defect'],
                $data['intake_condition'] ?? null,
                $data['planned_ready_on'] ?? null,
                $data['diagnostics_result'] ?? null,
                $data['issued_at'] ?? null,
                $data['quality_rating'] ?? null,
                $repairOrderId,
            ]
        );

        if ($affected === 0) {
            return null;
        }

        return $this->find($repairOrderId);
    }

    /**
     * Шаг 5: перевод заявки в статус «Выдана» с issued_at = now().
     * Название статуса передаётся параметром, а не склеивается с SQL.
     * Вызывается только внутри транзакции issueWithWork().
     */
    public function markIssued(int $repairOrderId, string $statusName = 'Выдана'): int
    {
        return DB::update(
            'UPDATE repair_order
             SET request_status_id = (
                     SELECT request_status_id FROM request_status WHERE name = ?
                 ),
                 issued_at = now()
             WHERE repair_order_id = ?',
            [$statusName, $repairOrderId]
        );
    }

    /**
     * Шаг 5: INSERT выполненной работы в той же транзакции.
     *
     * @param  array<string, mixed>  $data
     */
    public function addPerformedWork(int $repairOrderId, array $data): void
    {
        DB::insert(
            'INSERT INTO performed_work
                (repair_order_id, work_type_id, performed_on, actual_hours, price_at_work, note,
                 warranty_days, warranty_until)
             SELECT ?, wt.work_type_id, ?, ?, ?, ?, wt.warranty_days, ?::date + wt.warranty_days
             FROM work_type wt
             WHERE wt.work_type_id = ?',
            [
                $repairOrderId,
                $data['performed_on'],
                $data['actual_hours'],
                $data['price_at_work'],
                $data['note'] ?? null,
                $data['performed_on'],
                $data['work_type_id'],
            ]
        );
    }

    /** Удаление работы по составному ключу; false — строки уже нет. */
    public function deletePerformedWork(int $repairOrderId, int $workTypeId): bool
    {
        return DB::delete(
            'DELETE FROM performed_work WHERE repair_order_id = ? AND work_type_id = ?',
            [$repairOrderId, $workTypeId]
        ) > 0;
    }

    /**
     * Редактирование работы: DELETE + INSERT в одной транзакции.
     * Роль имеет INSERT/DELETE на performed_work, отдельный UPDATE не нужен.
     */
    public function replacePerformedWork(int $repairOrderId, int $oldWorkTypeId, array $data): bool
    {
        return DB::transaction(function () use ($repairOrderId, $oldWorkTypeId, $data): bool {
            $deleted = DB::delete(
                'DELETE FROM performed_work WHERE repair_order_id = ? AND work_type_id = ?',
                [$repairOrderId, $oldWorkTypeId]
            );

            if ($deleted === 0) {
                return false;
            }

            $this->addPerformedWork($repairOrderId, $data);

            return true;
        });
    }

    public function addInstalledPart(int $repairOrderId, array $data): void
    {
        DB::insert(
            'INSERT INTO installed_part
                (repair_order_id, part_id, qty, price_at_install, installed_on,
                 warranty_days, warranty_until)
             SELECT ?, p.part_id, ?, ?, ?, p.warranty_days, ?::date + p.warranty_days
             FROM part p
             WHERE p.part_id = ?',
            [
                $repairOrderId,
                $data['qty'],
                $data['price_at_install'],
                $data['installed_on'],
                $data['installed_on'],
                $data['part_id'],
            ]
        );
    }

    public function deleteInstalledPart(int $repairOrderId, int $partId): bool
    {
        return DB::delete(
            'DELETE FROM installed_part WHERE repair_order_id = ? AND part_id = ?',
            [$repairOrderId, $partId]
        ) > 0;
    }

    /** Редактирование запчасти: DELETE + INSERT в одной транзакции. */
    public function replaceInstalledPart(int $repairOrderId, int $oldPartId, array $data): bool
    {
        return DB::transaction(function () use ($repairOrderId, $oldPartId, $data): bool {
            $deleted = DB::delete(
                'DELETE FROM installed_part WHERE repair_order_id = ? AND part_id = ?',
                [$repairOrderId, $oldPartId]
            );

            if ($deleted === 0) {
                return false;
            }

            $this->addInstalledPart($repairOrderId, $data);

            return true;
        });
    }

    public function addPayment(int $repairOrderId, array $data): void
    {
        DB::insert(
            'INSERT INTO payment
                (repair_order_id, employee_id, paid_at, amount, payment_method, purpose)
             VALUES (?, ?, COALESCE(?::timestamptz, now()), ?, ?, ?)',
            [
                $repairOrderId,
                $data['employee_id'],
                $data['paid_at'] ?? null,
                $data['amount'],
                $data['payment_method'],
                $data['purpose'],
            ]
        );
    }

    public function deletePayment(int $repairOrderId, int $paymentId): bool
    {
        return DB::delete(
            'DELETE FROM payment WHERE repair_order_id = ? AND payment_id = ?',
            [$repairOrderId, $paymentId]
        ) > 0;
    }

    /** Редактирование платежа: DELETE + INSERT в одной транзакции. */
    public function replacePayment(int $repairOrderId, int $paymentId, array $data): bool
    {
        return DB::transaction(function () use ($repairOrderId, $paymentId, $data): bool {
            $deleted = DB::delete(
                'DELETE FROM payment WHERE repair_order_id = ? AND payment_id = ?',
                [$repairOrderId, $paymentId]
            );

            if ($deleted === 0) {
                return false;
            }

            $this->addPayment($repairOrderId, $data);

            return true;
        });
    }

    /**
     * C4: подсчёт связанных строк. Каждый count(*) параметризован;
     * до DELETE данные могут измениться, поэтому 23503 всё равно обрабатывается.
     *
     * @return array{performed_work: int, installed_part: int, payment: int, warranty_orders: int}
     */
    public function deleteCounts(int $repairOrderId): array
    {
        $row = DB::selectOne(
            'SELECT
                (SELECT COUNT(*) FROM performed_work WHERE repair_order_id = ?) AS performed_work,
                (SELECT COUNT(*) FROM installed_part WHERE repair_order_id = ?) AS installed_part,
                (SELECT COUNT(*) FROM payment WHERE repair_order_id = ?) AS payment,
                (SELECT COUNT(*) FROM repair_order WHERE primary_order_id = ?) AS warranty_orders,
                COALESCE((SELECT SUM(amount) FROM payment WHERE repair_order_id = ?), 0) AS payment_total,
                COALESCE((
                    SELECT json_agg(w.repair_order_id ORDER BY w.repair_order_id)
                    FROM repair_order w
                    WHERE w.primary_order_id = ?
                ), \'[]\'::json) AS warranty_numbers',
            [$repairOrderId, $repairOrderId, $repairOrderId, $repairOrderId, $repairOrderId, $repairOrderId]
        );

        $warrantyNumbers = json_decode((string) $row->warranty_numbers, true);
        if (! is_array($warrantyNumbers)) {
            $warrantyNumbers = [];
        }

        return [
            'performed_work' => (int) $row->performed_work,
            'installed_part' => (int) $row->installed_part,
            'payment' => (int) $row->payment,
            'payment_total' => $this->money($row->payment_total),
            'warranty_orders' => (int) $row->warranty_orders,
            'warranty_numbers' => array_map('intval', $warrantyNumbers),
        ];
    }

    /**
     * C4: DELETE по первичному ключу. false означает 0 удалённых строк.
     */
    public function delete(int $repairOrderId): bool
    {
        return DB::delete(
            'DELETE FROM repair_order WHERE repair_order_id = ?',
            [$repairOrderId]
        ) > 0;
    }

    public function find(int $repairOrderId): ?array
    {
        $from = $this->from();

        $sql = <<<SQL
            SELECT ro.repair_order_id,
                   ro.received_at,
                   ro.submission_method,
                   ro.claimed_defect,
                   ro.intake_condition,
                   ro.diagnostics_result,
                   ro.planned_ready_on,
                   ro.issued_at,
                   ro.quality_rating,
                   ro.primary_order_id,
                   rs.request_status_id,
                   rs.name AS status_name,
                   c.client_id,
                   c.last_name AS client_last_name,
                   c.first_name AS client_first_name,
                   c.middle_name AS client_middle_name,
                   c.email AS client_email,
                   c.phone AS client_phone,
                   c.city AS client_city,
                   c.registered_at AS client_registered_at,
                   d.device_id,
                   d.serial_number,
                   d.produced_year,
                   d.note AS device_note,
                   dm.device_model_id,
                   dm.name AS device_model,
                   dm.manufacturer,
                   dt.device_type_id,
                   dt.name AS device_type,
                   acc.employee_id AS accepted_employee_id,
                   TRIM(acc.last_name || ' ' || acc.first_name) AS accepted_employee,
                   acc.specialization AS accepted_employee_specialization,
                   asg.employee_id AS assigned_employee_id,
                   TRIM(asg.last_name || ' ' || asg.first_name) AS assigned_employee,
                   asg.specialization AS assigned_employee_specialization
            {$from}
            WHERE ro.repair_order_id = ?
            SQL;

        $row = DB::selectOne($sql, [$repairOrderId]);

        if ($row === null) {
            return null;
        }

        return [
            'id' => (int) $row->repair_order_id,
            'number' => (int) $row->repair_order_id,
            'primary_order_id' => $this->integer($row->primary_order_id),
            'status' => [
                'id' => (int) $row->request_status_id,
                'name' => $row->status_name,
            ],
            'submission_method' => $row->submission_method,
            'claimed_defect' => $row->claimed_defect,
            'intake_condition' => $row->intake_condition,
            'diagnostics_result' => $row->diagnostics_result,
            'received_at' => $this->dateTime($row->received_at),
            'planned_ready_on' => $this->date($row->planned_ready_on),
            'issued_at' => $this->dateTime($row->issued_at),
            'quality_rating' => $this->integer($row->quality_rating),
            'client' => [
                'id' => (int) $row->client_id,
                'last_name' => $row->client_last_name,
                'first_name' => $row->client_first_name,
                'middle_name' => $row->client_middle_name,
                'full_name' => trim($row->client_last_name . ' ' . $row->client_first_name . ' ' . ($row->client_middle_name ?? '')),
                'email' => $row->client_email,
                'phone' => $row->client_phone,
                'city' => $row->client_city,
                'registered_at' => $this->dateTime($row->client_registered_at),
            ],
            'device' => [
                'id' => (int) $row->device_id,
                'serial_number' => $row->serial_number,
                'model_id' => (int) $row->device_model_id,
                'model' => $row->device_model,
                'manufacturer' => $row->manufacturer,
                'type_id' => (int) $row->device_type_id,
                'type' => $row->device_type,
                'produced_year' => $this->integer($row->produced_year),
                'note' => $row->device_note,
            ],
            'accepted_employee' => [
                'id' => (int) $row->accepted_employee_id,
                'full_name' => $row->accepted_employee,
                'specialization' => $row->accepted_employee_specialization,
            ],
            'assigned_employee' => $row->assigned_employee_id === null ? null : [
                'id' => (int) $row->assigned_employee_id,
                'full_name' => $row->assigned_employee,
                'specialization' => $row->assigned_employee_specialization,
            ],
            'works' => $this->works($repairOrderId),
            'parts' => $this->parts($repairOrderId),
            'payments' => $this->payments($repairOrderId),
            'totals' => $this->totals($repairOrderId),
        ];
    }

    /** @return array<int, array<string, mixed>> */
    private function works(int $repairOrderId): array
    {
        $sql = <<<'SQL'
            SELECT pw.work_type_id,
                   wt.name AS work_name,
                   wt.norm_hours,
                   pw.warranty_days,
                   pw.warranty_until,
                   pw.performed_on,
                   pw.actual_hours,
                   pw.price_at_work,
                   pw.note
            FROM performed_work pw
            JOIN work_type wt ON wt.work_type_id = pw.work_type_id
            WHERE pw.repair_order_id = ?
            ORDER BY pw.performed_on, wt.name
            SQL;

        return array_map(function ($row) {
            return [
                'work_type_id' => (int) $row->work_type_id,
                'name' => $row->work_name,
                'norm_hours' => $this->money($row->norm_hours),
                'actual_hours' => $this->money($row->actual_hours),
                'price' => $this->money($row->price_at_work),
                'warranty_days' => $this->integer($row->warranty_days),
                'warranty_until' => $this->date($row->warranty_until),
                'performed_on' => $this->date($row->performed_on),
                'note' => $row->note,
            ];
        }, DB::select($sql, [$repairOrderId]));
    }

    /** @return array<int, array<string, mixed>> */
    private function parts(int $repairOrderId): array
    {
        $sql = <<<'SQL'
            SELECT ip.part_id,
                   p.article,
                   p.name AS part_name,
                   ip.warranty_days,
                   ip.warranty_until,
                   ip.qty,
                   ip.price_at_install,
                   ip.installed_on,
                   (ip.qty * ip.price_at_install) AS parts_total
            FROM installed_part ip
            JOIN part p ON p.part_id = ip.part_id
            WHERE ip.repair_order_id = ?
            ORDER BY ip.installed_on, p.name
            SQL;

        return array_map(function ($row) {
            return [
                'part_id' => (int) $row->part_id,
                'article' => $row->article,
                'name' => $row->part_name,
                'qty' => (int) $row->qty,
                'price' => $this->money($row->price_at_install),
                'total' => $this->money($row->parts_total),
                'warranty_days' => $this->integer($row->warranty_days),
                'warranty_until' => $this->date($row->warranty_until),
                'installed_on' => $this->date($row->installed_on),
            ];
        }, DB::select($sql, [$repairOrderId]));
    }

    /** @return array<int, array<string, mixed>> */
    private function payments(int $repairOrderId): array
    {
        $sql = <<<'SQL'
            SELECT pay.payment_id,
                   pay.paid_at,
                   pay.amount,
                   pay.payment_method,
                   pay.purpose,
                   pay.employee_id,
                   TRIM(e.last_name || ' ' || e.first_name) AS employee_name
            FROM payment pay
            LEFT JOIN employee e ON e.employee_id = pay.employee_id
            WHERE pay.repair_order_id = ?
            ORDER BY pay.paid_at
            SQL;

        return array_map(function ($row) {
            return [
                'payment_id' => (int) $row->payment_id,
                'paid_at' => $this->dateTime($row->paid_at),
                'amount' => $this->money($row->amount),
                'payment_method' => $row->payment_method,
                'purpose' => $row->purpose,
                'employee' => $row->employee_id === null ? null : [
                    'id' => (int) $row->employee_id,
                    'full_name' => $row->employee_name,
                ],
            ];
        }, DB::select($sql, [$repairOrderId]));
    }

    /** @return array<string, string> */
    private function totals(int $repairOrderId): array
    {
        $sql = <<<'SQL'
            SELECT COALESCE((SELECT SUM(pw.price_at_work)
                             FROM performed_work pw
                             WHERE pw.repair_order_id = ?), 0) AS works_total,
                   COALESCE((SELECT SUM(ip.qty * ip.price_at_install)
                             FROM installed_part ip
                             WHERE ip.repair_order_id = ?), 0) AS parts_total,
                   COALESCE((SELECT SUM(pay.amount)
                             FROM payment pay
                             WHERE pay.repair_order_id = ?), 0) AS paid_total
            SQL;

        $row = DB::selectOne($sql, [$repairOrderId, $repairOrderId, $repairOrderId]);

        return [
            'works_total' => $this->money($row->works_total),
            'parts_total' => $this->money($row->parts_total),
            'paid_total' => $this->money($row->paid_total),
        ];
    }

    /**
     * Агрегаты для экрана статистики: итоги за период и разбивка по типам устройств.
     * Суммы считаются по платежам, привязанным к заявкам.
     *
     * @return array{totals: array<string, string|int>, by_device_type: array<int, array<string, string|int>>}
     */
    public function stats(?string $receivedFrom, ?string $receivedTo): array
    {
        $periodConditions = [];
        $bindings = [];

        if ($receivedFrom !== null && $receivedFrom !== '') {
            $periodConditions[] = 'ot.received_at >= (?::date)::timestamptz';
            $bindings[] = $receivedFrom;
        }

        if ($receivedTo !== null && $receivedTo !== '') {
            $periodConditions[] = "ot.received_at < ((?::date) + INTERVAL '1 day')::timestamptz";
            $bindings[] = $receivedTo;
        }

        $periodWhere = $periodConditions === [] ? '' : 'WHERE ' . implode(' AND ', $periodConditions);
        $periodJoin = $periodConditions === [] ? '' : ' AND ' . implode(' AND ', $periodConditions);

        // CTE хранит по одной строке на заявку; период применяется в totals
        // через WHERE, а в разрезе типов — в ON LEFT JOIN, чтобы типы без
        // заявок остались в отчёте с нулями.
        $cte = <<<SQL
            WITH order_totals AS (
                SELECT ro.repair_order_id,
                       ro.received_at,
                       dt.device_type_id,
                       dt.name AS device_type_name,
                       COALESCE(SUM(pay.amount), 0) AS amount
                FROM repair_order ro
                JOIN device d         ON d.device_id = ro.device_id
                JOIN device_model dm  ON dm.device_model_id = d.device_model_id
                JOIN device_type dt   ON dt.device_type_id = dm.device_type_id
                LEFT JOIN payment pay ON pay.repair_order_id = ro.repair_order_id
                GROUP BY ro.repair_order_id, ro.received_at, dt.device_type_id, dt.name
            )
            SQL;

        $totalsSql = $cte . <<<SQL

            SELECT COUNT(*) AS orders_count,
                   COALESCE(SUM(ot.amount), 0) AS revenue,
                   COALESCE(ROUND(AVG(ot.amount), 2), 0) AS average_amount,
                   COALESCE(MIN(ot.amount), 0) AS min_amount,
                   COALESCE(MAX(ot.amount), 0) AS max_amount
            FROM order_totals ot
            {$periodWhere}
            SQL;

        $byTypeSql = $cte . <<<SQL

            SELECT dt.device_type_id,
                   dt.name AS device_type_name,
                   COUNT(ot.repair_order_id) AS orders_count,
                   COALESCE(SUM(ot.amount), 0) AS revenue,
                   COALESCE(ROUND(AVG(ot.amount), 2), 0) AS average_amount,
                   COALESCE(MIN(ot.amount), 0) AS min_amount,
                   COALESCE(MAX(ot.amount), 0) AS max_amount
            FROM device_type dt
            LEFT JOIN order_totals ot
                   ON ot.device_type_id = dt.device_type_id
                   {$periodJoin}
            GROUP BY dt.device_type_id, dt.name
            ORDER BY revenue DESC, dt.name
            SQL;

        $totals = DB::selectOne($totalsSql, $bindings);
        $byType = DB::select($byTypeSql, $bindings);

        return [
            'totals' => [
                'orders' => (int) $totals->orders_count,
                'revenue' => $this->money($totals->revenue),
                'average' => $this->money($totals->average_amount),
                'min' => $this->money($totals->min_amount),
                'max' => $this->money($totals->max_amount),
            ],
            'by_device_type' => array_map(fn ($row) => [
                'id' => (int) $row->device_type_id,
                'name' => $row->device_type_name,
                'orders' => (int) $row->orders_count,
                'revenue' => $this->money($row->revenue),
                'average' => $this->money($row->average_amount),
                'min' => $this->money($row->min_amount),
                'max' => $this->money($row->max_amount),
            ], $byType),
        ];
    }
    /** @return array<string, mixed> */
    private function mapListItem(object $row): array
    {
        return [
            'id' => (int) $row->repair_order_id,
            'number' => (int) $row->repair_order_id,
            'primary_order_id' => $this->integer($row->primary_order_id),
            'client' => [
                'id' => (int) $row->client_id,
                'full_name' => $row->client_full_name,
                'phone' => $row->client_phone,
            ],
            'device' => [
                'serial_number' => $row->serial_number,
                'model' => $row->device_model,
                'type' => $row->device_type,
            ],
            'status' => [
                'id' => (int) $row->request_status_id,
                'name' => $row->status_name,
            ],
            'submission_method' => $row->submission_method,
            'claimed_defect' => $row->claimed_defect,
            'received_at' => $this->dateTime($row->received_at),
            'planned_ready_on' => $this->date($row->planned_ready_on),
            'issued_at' => $this->dateTime($row->issued_at),
            'quality_rating' => $this->integer($row->quality_rating),
            'accepted_employee' => $row->accepted_employee,
            'assigned_employee' => $row->assigned_employee ?? 'не назначен',
        ];
    }
}
