<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/** Запчасти: только чтение справочника для E5. */
class PartRepository extends BaseRepository
{
    /** @return array<int, array<string, mixed>> */
    public function all(): array
    {
        $rows = DB::select(
            'SELECT part_id, article, name, price, stock_qty, warranty_days
             FROM part
             ORDER BY name'
        );

        return array_map(fn ($row) => [
            'id' => (int) $row->part_id,
            'article' => $row->article,
            'name' => $row->name,
            'price' => $this->money($row->price),
            'stock_qty' => (int) $row->stock_qty,
            'warranty_days' => $this->integer($row->warranty_days),
        ], $rows);
    }
}
