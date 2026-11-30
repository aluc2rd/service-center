<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/** Справочник видов работ: норматив, цена, гарантия. */
class WorkTypeRepository extends BaseRepository
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function all(): array
    {
        return DB::table('work_type')
            ->select(['work_type_id', 'name', 'norm_hours', 'price', 'warranty_days'])
            ->orderBy('name')
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->work_type_id,
                'name' => $row->name,
                'norm_hours' => $this->money($row->norm_hours),
                'price' => $this->money($row->price),
                'warranty_days' => $this->integer($row->warranty_days),
            ])
            ->all();
    }
}
