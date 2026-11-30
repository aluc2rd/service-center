<?php

namespace App\Exceptions;

use Illuminate\Database\QueryException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use PDOException;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * Единая точка превращения ошибок БД в понятный JSON.
 * Пользователь не видит ни SQL, ни stack trace — подробности пишутся в лог.
 */
class Handler extends ExceptionHandler
{
    public function register(): void
    {
        parent::register();

        // QueryException наследует PDOException, поэтому достаточно одного обработчика.
        $this->renderable(function (PDOException $e, $request) {
            return $this->databaseError($e, $request);
        });
    }

    private function databaseError(Throwable $e, $request): ?Response
    {
        if (! $request->is('api/*')) {
            return null;
        }

        // Подробности (SQL, SQLSTATE, хост) — только в storage/logs/laravel.log.
        report($e);

        $sqlState = $this->sqlState($e);

        $message = match (true) {
            $this->isAuthenticationError($e, $sqlState) => 'Неверный пароль подключения к БД',
            str_starts_with($sqlState, '08') => 'Нет связи с сервером баз данных',
            default => 'Ошибка базы данных',
        };

        return response()->json(['error' => $message], Response::HTTP_SERVICE_UNAVAILABLE);
    }

    /**
     * Неверный пароль: SQLSTATE 28P01/28000 либо текст libpq.
     * pdo_pgsql при ошибке аутентификации часто возвращает 08006,
     * поэтому одного SQLSTATE недостаточно.
     */
    private function isAuthenticationError(Throwable $e, string $sqlState): bool
    {
        if (in_array($sqlState, ['28P01', '28000'], true)) {
            return true;
        }

        return str_contains($e->getMessage(), 'password authentication failed')
            || str_contains($e->getMessage(), 'no password supplied')
            || str_contains($e->getMessage(), 'authentication failed');
    }

    private function sqlState(Throwable $e): string
    {
        if ($e instanceof PDOException && is_array($e->errorInfo ?? null) && ($e->errorInfo[0] ?? null) !== null) {
            return (string) $e->errorInfo[0];
        }

        return (string) $e->getCode();
    }
}
