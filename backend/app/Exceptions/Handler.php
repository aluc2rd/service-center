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

        // Ошибки бизнес-правил заявки.
        $this->renderable(function (OrderRuleException $e, $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            return response()->json([
                'error' => $e->getMessage(),
                'code' => $e->rule,
            ], $e->rule === 'repair_order_not_found' ? 404 : 422);
        });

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

        // Ошибки целостности: код SQLSTATE + имя ограничения, без разбора
        // локализованного текста сервера для классификации.
        if (in_array($sqlState, ['23505', '23503', '23514', '23502'], true)) {
            $constraint = $this->constraintError($e, $sqlState);

            return response()->json([
                'error' => $constraint['message'],
                'sqlstate' => $sqlState,
                'constraint' => $constraint['constraint'],
                'field' => $constraint['field'],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        if (in_array($sqlState, ['40001', '40P01'], true)) {
            $definition = config('db_errors.sqlstates.' . $sqlState, [
                'message' => 'Конфликт транзакций. Попробуйте ещё раз.',
            ]);

            return response()->json([
                'error' => $definition['message'],
                'sqlstate' => $sqlState,
                'constraint' => null,
                'field' => null,
            ], Response::HTTP_CONFLICT);
        }

        if (str_starts_with($sqlState, '08')) {
            return response()->json([
                'error' => config('db_errors.connection_message'),
                'sqlstate' => $sqlState,
                'constraint' => null,
                'field' => null,
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        if ($this->isAuthenticationError($e, $sqlState)) {
            return response()->json([
                'error' => 'Неверный пароль подключения к БД',
                'sqlstate' => $sqlState,
                'constraint' => null,
                'field' => null,
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return response()->json([
            'error' => config('db_errors.unknown_message'),
            'sqlstate' => $sqlState,
            'constraint' => null,
            'field' => null,
        ], Response::HTTP_INTERNAL_SERVER_ERROR);
    }

    /**
     * Понятное сообщение для нарушения UNIQUE/CHECK/FK/NOT NULL.
     * SQLSTATE берётся из errorInfo[0], имя ограничения — из диагностики
     * драйвера (PDO не отдаёт отдельного поля constraint, поэтому имя
     * извлекается из ошибки; SQLSTATE остаётся главным классификатором).
     *
     * @return array{message: string, constraint: string|null, field: string|null}
     */
    private function constraintError(Throwable $e, string $sqlState): array
    {
        $driverMessage = $e instanceof PDOException && isset($e->errorInfo[2])
            ? (string) $e->errorInfo[2]
            : $e->getMessage();

        $constraint = null;
        if (preg_match('/constraint "([^"]+)"/', $driverMessage, $match)) {
            $constraint = $match[1];
        } elseif (preg_match('/column "([^"]+)"/', $driverMessage, $match)) {
            $constraint = $match[1];
        }

        $known = $constraint !== null
            ? config('db_errors.constraints.' . $constraint)
            : null;

        if (is_array($known)) {
            return [
                'message' => $known['message'],
                'constraint' => $constraint,
                'field' => $known['field'] ?? null,
            ];
        }

        if ($sqlState === '23502') {
            return [
                'message' => config('db_errors.not_null_field_message'),
                'constraint' => $constraint,
                'field' => $constraint,
            ];
        }

        $definition = config('db_errors.sqlstates.' . $sqlState, [
            'message' => 'Данные не соответствуют ограничениям базы данных.',
            'field' => null,
        ]);

        return [
            'message' => $definition['message'],
            'constraint' => $constraint,
            'field' => $definition['field'] ?? null,
        ];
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
