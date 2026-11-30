<?php

namespace App\Http\Requests;

use App\Services\RepairOrderService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Валидация query-параметров списка заявок.
 * Всё, что не прошло проверку, отсекается до обращения к БД (ответ 422).
 */
class RepairOrderFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'status_id' => ['nullable', 'integer', 'min:1'],
            'device_type_id' => ['nullable', 'integer', 'min:1'],
            'submission_method' => ['nullable', 'string', Rule::in(RepairOrderService::SUBMISSION_METHODS)],
            'received_from' => ['nullable', 'date_format:Y-m-d'],
            'received_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:received_from'],
            // sort/order намеренно не ограничиваем списком: неизвестное значение
            // отбросит белый список в RepairOrderService (без ошибки для клиента).
            'sort' => ['nullable', 'string', 'max:64'],
            'order' => ['nullable', 'string', 'max:8'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:'.RepairOrderService::MAX_PER_PAGE],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'search.max' => 'Строка поиска не должна быть длиннее 100 символов.',
            'submission_method.in' => 'Способ подачи: онлайн, в пункте или курьер.',
            'received_from.date_format' => 'Дата «с» должна быть в формате ГГГГ-ММ-ДД.',
            'received_to.after_or_equal' => 'Дата «по» не может быть раньше даты «с».',
            'sort.max' => 'Слишком длинное имя поля сортировки.',
            'order.max' => 'Направление сортировки: asc или desc.',
            'per_page.max' => 'Не более 100 записей на страницу.',
            'page.min' => 'Номер страницы начинается с 1.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $search = $this->input('search');

        if (is_string($search)) {
            $this->merge(['search' => trim($search)]);
        }
    }
}
