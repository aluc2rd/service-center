<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/**
 * Клиенты: поиск по ФИО/email, фильтр по городу, количество заявок.
 */
class ClientRepository extends BaseRepository
{
    private const SORTABLE = [
        'last_name' => 'c.last_name',
        'registered_at' => 'c.registered_at',
        'city' => 'c.city',
    ];

    /**
     * @param  array<string, mixed>  $filters
     * @return array{data: array<int, array<string, mixed>>, meta: array<string, int>}
     */
    /**
     * C2/A1: INSERT с явным перечнем столбцов. client_id не передаётся —
     * его генерирует identity-последовательность; RETURNING возвращает ключ.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function create(array $data): array
    {
        $row = DB::selectOne(
            'INSERT INTO client (email, last_name, first_name, middle_name, phone, city)
             VALUES (?, ?, ?, ?, ?, ?)
             RETURNING client_id, email, last_name, first_name, middle_name, phone, city, registered_at,
                       0 AS orders_count',
            [
                $data['email'],
                $data['last_name'],
                $data['first_name'],
                $data['middle_name'] ?? null,
                $data['phone'],
                $data['city'],
            ]
        );

        return $this->mapItem($row);
    }

    public function paginate(
        array $filters,
        ?string $sort,
        ?string $order,
        int $page,
        int $perPage,
    ): array {
        $bindings = [];
        $where = $this->whereClause($filters, $bindings);
        $sortColumn = $this->resolveSortColumn($sort, self::SORTABLE, 'c.last_name');
        $sortDirection = $this->resolveSortDirection($order);

        // Количество заявок считаем отдельным агрегатом и присоединяем —
        // так список клиентов остаётся одним запросом (без N+1).
        $sql = <<<SQL
            SELECT c.client_id,
                   c.last_name,
                   c.first_name,
                   c.middle_name,
                   c.email,
                   c.phone,
                   c.city,
                   c.registered_at,
                   COALESCE(agg.orders_count, 0) AS orders_count
            FROM client c
            LEFT JOIN (
                SELECT ro.client_id, COUNT(*) AS orders_count
                FROM repair_order ro
                GROUP BY ro.client_id
            ) agg ON agg.client_id = c.client_id
            WHERE {$where}
            ORDER BY {$sortColumn} {$sortDirection}, c.client_id
            LIMIT ?::int OFFSET ?::int
            SQL;

        $rows = DB::select($sql, array_merge($bindings, [$perPage, ($page - 1) * $perPage]));

        $countSql = "SELECT COUNT(*) AS total FROM client c WHERE {$where}";
        $total = (int) DB::selectOne($countSql, $bindings)->total;

        return [
            'data' => array_map(fn ($row) => $this->mapItem($row), $rows),
            'meta' => $this->buildPaginationMeta($page, $perPage, $total),
        ];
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
            $conditions[] = "(
                (c.last_name || ' ' || c.first_name || COALESCE(' ' || c.middle_name, '')) ILIKE ?
                OR c.email ILIKE ?
            )";
            $like = '%' . $search . '%';
            $bindings[] = $like;
            $bindings[] = $like;
        }

        if (! empty($filters['city'])) {
            $conditions[] = 'c.city = ?';
            $bindings[] = (string) $filters['city'];
        }

        return implode("\n              AND ", $conditions);
    }

    /** @return array<string, mixed> */
    private function mapItem(object $row): array
    {
        return [
            'id' => (int) $row->client_id,
            'last_name' => $row->last_name,
            'first_name' => $row->first_name,
            'middle_name' => $row->middle_name,
            'full_name' => trim($row->last_name . ' ' . $row->first_name . ' ' . ($row->middle_name ?? '')),
            'email' => $row->email,
            'phone' => $row->phone,
            'city' => $row->city,
            'registered_at' => $this->dateTime($row->registered_at),
            'orders_count' => (int) $row->orders_count,
        ];
    }
}
