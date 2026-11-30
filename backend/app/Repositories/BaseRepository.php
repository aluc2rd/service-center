<?php

namespace App\Repositories;

use Carbon\CarbonImmutable;

/**
 * Общие помощники для репозиториев: приведение типов из pdo_pgsql
 * и служебные методы (белый список сортировки, метаданные пагинации).
 */
abstract class BaseRepository
{
    /**
     * numeric(10,2) приходит строкой. Форматируем без float,
     * чтобы не потерять копейки: "1990" -> "1990.00", "1990.5" -> "1990.50".
     */
    protected function money(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $string = trim((string) $value);
        $negative = str_starts_with($string, '-');
        $string = ltrim($string, '+-');

        [$integer, $fraction] = array_pad(explode('.', $string, 2), 2, '');
        $fraction = str_pad(substr($fraction, 0, 2), 2, '0');

        return ($negative ? '-' : '') . ($integer === '' ? '0' : $integer) . '.' . $fraction;
    }

    /** timestamptz -> Carbon с часовым поясом приложения. */
    protected function dateTime(mixed $value): ?CarbonImmutable
    {
        return $value === null
            ? null
            : CarbonImmutable::parse((string) $value)->setTimezone(config('app.timezone'));
    }

    /** date -> Carbon (начало суток, без времени). */
    protected function date(mixed $value): ?CarbonImmutable
    {
        return $value === null
            ? null
            : CarbonImmutable::parse((string) $value)->startOfDay();
    }

    protected function integer(mixed $value): ?int
    {
        return $value === null ? null : (int) $value;
    }

    protected function boolean(mixed $value): ?bool
    {
        if ($value === null) {
            return null;
        }

        if (is_bool($value)) {
            return $value;
        }

        return in_array(strtolower((string) $value), ['t', 'true', '1', 'y', 'yes'], true);
    }

    /**
     * Белый список сортировки: в SQL попадает только значение из карты,
     * пользовательская строка никогда не склеивается с запросом.
     *
     * @param  array<string, string>  $map
     */
    protected function resolveSortColumn(?string $key, array $map, string $default): string
    {
        return $map[$key] ?? $default;
    }

    protected function resolveSortDirection(?string $direction): string
    {
        return strtolower((string) $direction) === 'asc' ? 'ASC' : 'DESC';
    }

    /** @return array{current_page: int, last_page: int, per_page: int, total: int} */
    protected function buildPaginationMeta(int $page, int $perPage, int $total): array
    {
        return [
            'current_page' => $page,
            'last_page' => max(1, (int) ceil($total / $perPage)),
            'per_page' => $perPage,
            'total' => $total,
        ];
    }
}
