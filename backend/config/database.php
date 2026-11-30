<?php

use Illuminate\Support\Str;

return [

    /*
    |--------------------------------------------------------------------------
    | Соединение по умолчанию
    |--------------------------------------------------------------------------
    | Работаем только с PostgreSQL. SQLite оставлен для тестов.
    */

    'default' => env('DB_CONNECTION', 'pgsql'),

    'connections' => [

        'pgsql' => [
            'driver' => 'pgsql',
            'host' => env('DB_HOST', '127.0.0.1'),
            'port' => env('DB_PORT', '5432'),
            'database' => env('DB_DATABASE', 'service_center'),
            'username' => env('DB_USERNAME', 'service_center_app'),
            'password' => env('DB_PASSWORD', ''),
            'charset' => 'utf8',
            'prefix' => '',
            'prefix_indexes' => true,
            'search_path' => 'public',
            'sslmode' => env('DB_SSLMODE', 'prefer'),

            // Таймауты. Читаются кастомным коннектором (App\Database\PostgresConnector)
            // и передаются в libpq: connect_timeout — в секундах,
            // statement_timeout — в миллисекундах.
            'connect_timeout' => (int) env('DB_CONNECT_TIMEOUT', 5),
            'statement_timeout' => (int) env('DB_STATEMENT_TIMEOUT', 30000),

            // Дополнительно: нативные подготовленные запросы (без эмуляции)
            // и исключения вместо молчаливого false.
            'options' => [
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_TIMEOUT => (int) env('DB_CONNECT_TIMEOUT', 5),
                // PHP-аналог пула для web: соединение живёт в процессе и
                // переиспользуется между запросами (закрывается при завершении процесса).
                PDO::ATTR_PERSISTENT => true,
            ],
        ],

        'sqlite' => [
            'driver' => 'sqlite',
            'database' => env('DB_DATABASE', database_path('database.sqlite')),
            'prefix' => '',
            'foreign_key_constraints' => true,
        ],

    ],

    /*
    |--------------------------------------------------------------------------
    | Миграции
    |--------------------------------------------------------------------------
    | Схема БД создаётся отдельным SQL-скриптом, миграции в проекте не нужны.
    */

    'migrations' => [
        'table' => 'migrations',
        'update_date_on_publish' => true,
    ],

    'redis' => [
        'client' => env('REDIS_CLIENT', 'phpredis'),
        'options' => [
            'cluster' => env('REDIS_CLUSTER', 'redis'),
            'prefix' => env('REDIS_PREFIX', Str::slug(env('APP_NAME', 'laravel'), '_').'_database_'),
        ],
        'default' => [
            'url' => env('REDIS_URL'),
            'host' => env('REDIS_HOST', '127.0.0.1'),
            'username' => env('REDIS_USERNAME'),
            'password' => env('REDIS_PASSWORD'),
            'port' => env('REDIS_PORT', '6379'),
            'database' => env('REDIS_DB', '0'),
        ],
    ],

];
