<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

/** Проверка соединения: от чьего имени работаем и какая версия PostgreSQL. */
class HealthRepository extends BaseRepository
{
    /** @return array{user: string, version: string} */
    public function info(): array
    {
        $sql = 'SELECT current_user AS db_user, version() AS version';

        $row = DB::selectOne($sql);

        return [
            'user' => (string) $row->db_user,
            'version' => (string) $row->version,
        ];
    }
}
