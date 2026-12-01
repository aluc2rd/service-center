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

        // Ограничения целостности — это ошибки ввода, а не сбой сервера.
        if (in_array($sqlState, ['23505', '23503', '23514', '23502'], true)) {
            $constraint = $this->constraintError($e, $sqlState);

            return response()->json([
                'error' => $constraint['message'],
                'constraint' => $constraint['constraint'],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $message = match (true) {
            $this->isAuthenticationError($e, $sqlState) => 'Неверный пароль подключения к БД',
            str_starts_with($sqlState, '08') => 'Нет связи с сервером баз данных',
            default => 'Ошибка базы данных',
        };

        return response()->json(['error' => $message], Response::HTTP_SERVICE_UNAVAILABLE);
    }

    /**
     * Понятное сообщение для нарушения UNIQUE/CHECK/FK/NOT NULL.
     *
     * @return array{message: string, constraint: string|null}
     */
    private function constraintError(Throwable $e, string $sqlState): array
    {
        $raw = $e->getMessage();
        $constraint = null;

        if (preg_match('/constraint "([^"]+)"/', $raw, $match)) {
            $constraint = $match[1];
        } elseif (preg_match('/column "([^"]+)"/', $raw, $match)) {
            $constraint = $match[1];
        }

        $messages = [
            'client_email_key' => 'Клиент с таким email уже зарегистрирован.',
            'client_phone_check' => 'Телефон должен быть в формате +7 и 10 цифр.',
            'device_serial_number_key' => 'Устройство с таким серийным номером уже зарегистрировано.',
            'repair_order_claimed_defect_len_check' => 'Описание неисправности должно содержать не менее 30 символов.',
            'repair_order_planned_not_earlier_check' => 'Плановая дата выдачи не может быть раньше даты приёмки.',
            'repair_order_issued_after_received_check' => 'Дата выдачи должна быть позже даты приёмки.',
            'repair_order_submission_method_check' => 'Выберите способ подачи из списка.',
            'payment_amount_check' => 'Сумма платежа должна быть больше нуля.',
            'payment_payment_method_check' => 'Выберите способ оплаты из списка.',
            'payment_purpose_check' => 'Выберите назначение платежа из списка.',
            'repair_order_client_id_fkey' => 'У клиента есть заявки: удаление невозможно.',
            'repair_order_device_id_fkey' => 'У устройства есть заявки: удаление невозможно.',
            'repair_order_accepted_employee_id_fkey' => 'Сотрудник принимал заявки: удаление невозможно.',
            'payment_employee_id_fkey' => 'Сотрудник принимал платежи: удаление невозможно.',
        ];

        if ($constraint !== null && isset($messages[$constraint])) {
            return ['message' => $messages[$constraint], 'constraint' => $constraint];
        }

        if ($sqlState === '23502') {
            return ['message' => 'Заполните все обязательные поля.', 'constraint' => $constraint];
        }

        if ($sqlState === '23503') {
            return ['message' => 'Связанная запись не найдена или уже используется.', 'constraint' => $constraint];
        }

        return ['message' => 'Данные не соответствуют ограничениям базы данных.', 'constraint' => $constraint];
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
