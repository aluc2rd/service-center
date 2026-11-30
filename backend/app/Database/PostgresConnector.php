<?php

namespace App\Database;

use Illuminate\Database\Connectors\PostgresConnector as BasePostgresConnector;
use PDO;

/**
 * Штатный коннектор Laravel не умеет передавать в libpq connect_timeout
 * и statement_timeout, поэтому:
 *   - connect_timeout добавляем в DSN (libpq понимает этот параметр);
 *   - statement_timeout выставляем командой SET сразу после подключения.
 *
 * Регистрируется в AppServiceProvider: $app->bind('db.connector.pgsql', ...).
 */
class PostgresConnector extends BasePostgresConnector
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function connect(array $config): PDO
    {
        $pdo = parent::connect($config);

        // Значение берётся из config/database.php и приводится к int,
        // поэтому подстановка в SET безопасна.
        $statementTimeout = (int) ($config['statement_timeout'] ?? 30000);
        $pdo->exec('SET statement_timeout = ' . $statementTimeout);

        return $pdo;
    }

    /**
     * @param  array<string, mixed>  $config
     */
    protected function getDsn(array $config): string
    {
        $dsn = parent::getDsn($config);

        return $dsn . ';connect_timeout=' . (int) ($config['connect_timeout'] ?? 5);
    }
}
