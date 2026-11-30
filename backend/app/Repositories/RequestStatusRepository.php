<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/** Справочник статусов заявки (для фильтра на фронте). */
class RequestStatusRepository extends BaseRepository
{
    /** @return array<int, array{id: int, name: string}> */
    public function all(): array
    {
        // Простой справочник — Query Builder, столбцы перечислены явно.
        return DB::table('request_status')
            ->select(['request_status_id', 'name'])
            ->orderBy('request_status_id')
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->request_status_id,
                'name' => $row->name,
            ])
            ->all();
    }
}
