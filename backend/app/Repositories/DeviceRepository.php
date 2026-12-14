<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/**
 * Устройства: поиск по серийному номеру и модели, фильтры по типу
 * и производителю, количество ремонтов каждого устройства.
 */
class DeviceRepository extends BaseRepository
{
    private const SORTABLE = [
        'model' => 'dm.name',
        'produced_year' => 'd.produced_year',
        'manufacturer' => 'dm.manufacturer',
        'serial_number' => 'd.serial_number',
    ];

    /**
     * @param  array<string, mixed>  $filters
     * @return array{data: array<int, array<string, mixed>>, meta: array<string, int>}
     */
    /**
     * C2/A2: INSERT без суррогатного ключа, RETURNING возвращает device_id.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function create(array $data): array
    {
        $row = DB::selectOne(
            'INSERT INTO device (serial_number, device_model_id, produced_year, note)
             VALUES (?, ?, ?, ?)
             RETURNING device_id, serial_number, device_model_id, produced_year, note',
            [
                $data['serial_number'] ?? null,
                $data['device_model_id'],
                $data['produced_year'] ?? null,
                $data['note'] ?? null,
            ]
        );

        return [
            'id' => (int) $row->device_id,
            'serial_number' => $row->serial_number,
            'model_id' => (int) $row->device_model_id,
            'produced_year' => $this->integer($row->produced_year),
            'note' => $row->note,
        ];
    }

    /** Модели устройств для каскадного списка «Тип → Модель». */
    public function models(?int $deviceTypeId): array
    {
        $where = $deviceTypeId !== null ? 'WHERE dm.device_type_id = ?' : '';
        $bindings = $deviceTypeId !== null ? [$deviceTypeId] : [];

        $rows = DB::select(
            "SELECT dm.device_model_id, dm.name, dm.manufacturer, dm.released_year,
                    dm.device_type_id, dt.name AS type_name
             FROM device_model dm
             JOIN device_type dt ON dt.device_type_id = dm.device_type_id
             {$where}
             ORDER BY dt.name, dm.name",
            $bindings
        );

        return array_map(fn ($row) => [
            'id' => (int) $row->device_model_id,
            'name' => $row->name,
            'manufacturer' => $row->manufacturer,
            'released_year' => $this->integer($row->released_year),
            'type_id' => (int) $row->device_type_id,
            'type' => $row->type_name,
        ], $rows);
    }

    public function paginate(
        array $filters,
        ?string $sort,
        ?string $order,
        int $page,
        int $perPage,
    ): array {
        $from = $this->from();
        $bindings = [];
        $where = $this->whereClause($filters, $bindings);
        $sortColumn = $this->resolveSortColumn($sort, self::SORTABLE, 'dm.name');
        $sortDirection = $this->resolveSortDirection($order);

        $sql = <<<SQL
            SELECT d.device_id,
                   d.serial_number,
                   d.produced_year,
                   d.note,
                   dm.device_model_id,
                   dm.name AS model_name,
                   dm.manufacturer,
                   dm.released_year,
                   dt.device_type_id,
                   dt.name AS device_type,
                   COALESCE(agg.orders_count, 0) AS orders_count
            {$from}
            WHERE {$where}
            ORDER BY {$sortColumn} {$sortDirection}, d.device_id
            LIMIT ?::int OFFSET ?::int
            SQL;

        $rows = DB::select($sql, array_merge($bindings, [$perPage, ($page - 1) * $perPage]));

        $countSql = "SELECT COUNT(*) AS total {$from} WHERE {$where}";
        $total = (int) DB::selectOne($countSql, $bindings)->total;

        return [
            'data' => array_map(fn ($row) => $this->mapItem($row), $rows),
            'meta' => $this->buildPaginationMeta($page, $perPage, $total),
        ];
    }

    /** FROM + JOIN + агрегат по числу ремонтов (один запрос на список). */
    private function from(): string
    {
        return <<<'SQL'
            FROM device d
            JOIN device_model dm ON dm.device_model_id = d.device_model_id
            JOIN device_type dt  ON dt.device_type_id = dm.device_type_id
            LEFT JOIN (
                SELECT ro.device_id, COUNT(*) AS orders_count
                FROM repair_order ro
                GROUP BY ro.device_id
            ) agg ON agg.device_id = d.device_id
            SQL;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @param  array<int, mixed>  $bindings
     */
    private function whereClause(array $filters, array &$bindings): string
    {
        $conditions = ['1 = 1'];

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $conditions[] = '(d.serial_number ILIKE ? OR dm.name ILIKE ?)';
            $like = '%' . $search . '%';
            $bindings[] = $like;
            $bindings[] = $like;
        }

        if (! empty($filters['device_type_id'])) {
            $conditions[] = 'dt.device_type_id = ?';
            $bindings[] = (int) $filters['device_type_id'];
        }

        if (! empty($filters['manufacturer'])) {
            $conditions[] = 'dm.manufacturer = ?';
            $bindings[] = (string) $filters['manufacturer'];
        }

        if (! empty($filters['available_only'])) {
            $conditions[] = 'NOT EXISTS (
                SELECT 1
                FROM repair_order busy
                WHERE busy.device_id = d.device_id
                  AND busy.deleted_at IS NULL
                  AND busy.request_status_id NOT IN (5, 6)
            )';
        }

        return implode("\n              AND ", $conditions);
    }

    /** Справочник типов устройств для выпадающего списка фильтра. */
    public function types(): array
    {
        return DB::table('device_type')
            ->select(['device_type_id', 'name'])
            ->orderBy('name')
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->device_type_id,
                'name' => $row->name,
            ])
            ->all();
    }

    /** @return array<string, mixed> */
    private function mapItem(object $row): array
    {
        return [
            'id' => (int) $row->device_id,
            'serial_number' => $row->serial_number,
            'produced_year' => $this->integer($row->produced_year),
            'note' => $row->note,
            'model' => [
                'id' => (int) $row->device_model_id,
                'name' => $row->model_name,
                'manufacturer' => $row->manufacturer,
                'released_year' => $this->integer($row->released_year),
            ],
            'type' => [
                'id' => (int) $row->device_type_id,
                'name' => $row->device_type,
            ],
            'orders_count' => (int) $row->orders_count,
        ];
    }
}
