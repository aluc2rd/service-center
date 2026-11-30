<?php

namespace App\Providers;

use App\Database\PostgresConnector;
use App\Exceptions\Handler;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Свой коннектор: connect_timeout в DSN + statement_timeout после подключения.
        $this->app->bind('db.connector.pgsql', PostgresConnector::class);

        // Свой обработчик исключений: PDOException -> аккуратный JSON без stack trace.
        $this->app->singleton(ExceptionHandler::class, Handler::class);
    }

    public function boot(): void
    {
        // Даты в JSON — ISO 8601 с часовым поясом, без микросекунд.
        CarbonImmutable::serializeUsing(
            static fn (CarbonImmutable $date): string => $date->format('Y-m-d\TH:i:sP')
        );

        // Журнал запросов для защиты: видно реальный SQL и подставленные параметры.
        // Уровень debug — включается LOG_LEVEL=debug в .env.
        DB::listen(function ($query): void {
            Log::debug('SQL', [
                'sql' => $query->sql,
                'bindings' => $query->bindings,
                'time' => $query->time,
            ]);
        });
    }
}
