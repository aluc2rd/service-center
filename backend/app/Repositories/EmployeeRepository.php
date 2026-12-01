<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/** Действующие сотрудники для выбора принявшего/исполнителя. */
class EmployeeRepository extends BaseRepository
{
    /** @return array<int, array<string, mixed>> */
    public function active(): array
    {
        $rows = DB::select(
            "SELECT employee_id, last_name, first_name, specialization
             FROM employee
             WHERE is_active = true
             ORDER BY last_name, first_name, employee_id"
        );

        return array_map(fn ($row) => [
            'id' => (int) $row->employee_id,
            'full_name' => trim($row->last_name . ' ' . $row->first_name),
            'specialization' => $row->specialization,
        ], $rows);
    }
}
