<?php

/*
|--------------------------------------------------------------------------
| Словарь ошибок базы данных
|--------------------------------------------------------------------------
| SQLSTATE определяет класс ошибки, имя ограничения — конкретное поле
| и понятный текст. Текст сервера для классификации не используется.
|
| field — имя столбца/поля для формы; null — общая ошибка.
*/

return [
    'constraints' => [
        'client_email_key' => [
            'field' => 'email',
            'message' => 'Клиент с таким email уже зарегистрирован.',
        ],
        'client_phone_check' => [
            'field' => 'phone',
            'message' => 'Телефон должен быть в формате +7 и 10 цифр.',
        ],
        'device_serial_number_key' => [
            'field' => 'serial_number',
            'message' => 'Устройство с таким серийным номером уже зарегистрировано.',
        ],
        'device_produced_year_check' => [
            'field' => 'produced_year',
            'message' => 'Год выпуска не может быть раньше 1990.',
        ],
        'device_device_model_id_fkey' => [
            'field' => 'device_model_id',
            'message' => 'Выбранная модель устройства не найдена.',
        ],
        'device_model_released_year_check' => [
            'field' => 'released_year',
            'message' => 'Год начала выпуска модели не может быть раньше 1990.',
        ],
        'device_model_device_type_id_fkey' => [
            'field' => 'device_type_id',
            'message' => 'Выбранный тип устройства не найден.',
        ],
        'device_type_name_key' => [
            'field' => 'name',
            'message' => 'Тип устройства с таким названием уже существует.',
        ],
        'employee_tab_number_key' => [
            'field' => 'tab_number',
            'message' => 'Сотрудник с таким табельным номером уже существует.',
        ],
        'employee_phone_check' => [
            'field' => 'phone',
            'message' => 'Телефон сотрудника должен быть в формате +7 и 10 цифр.',
        ],
        'request_status_name_key' => [
            'field' => 'name',
            'message' => 'Статус с таким названием уже существует.',
        ],
        'work_type_name_key' => [
            'field' => 'name',
            'message' => 'Вид работы с таким названием уже существует.',
        ],
        'work_type_norm_hours_check' => [
            'field' => 'norm_hours',
            'message' => 'Норматив времени должен быть больше нуля.',
        ],
        'work_type_price_check' => [
            'field' => 'price',
            'message' => 'Цена работы не может быть отрицательной.',
        ],
        'work_type_warranty_days_check' => [
            'field' => 'warranty_days',
            'message' => 'Гарантийный срок не может быть отрицательным.',
        ],
        'part_article_key' => [
            'field' => 'article',
            'message' => 'Запчасть с таким артикулом уже существует.',
        ],
        'part_price_check' => [
            'field' => 'price',
            'message' => 'Цена запчасти не может быть отрицательной.',
        ],
        'part_stock_qty_check' => [
            'field' => 'stock_qty',
            'message' => 'Остаток на складе не может быть отрицательным.',
        ],
        'part_warranty_days_check' => [
            'field' => 'warranty_days',
            'message' => 'Гарантийный срок запчасти не может быть отрицательным.',
        ],
        'repair_order_submission_method_check' => [
            'field' => 'submission_method',
            'message' => 'Выберите способ подачи: онлайн, в пункте или курьер.',
        ],
        'repair_order_claimed_defect_len_check' => [
            'field' => 'claimed_defect',
            'message' => 'Описание неисправности должно содержать не менее 30 символов.',
        ],
        'repair_order_planned_not_earlier_check' => [
            'field' => 'planned_ready_on',
            'message' => 'Плановая дата выдачи не может быть раньше даты приёмки.',
        ],
        'repair_order_issued_after_received_check' => [
            'field' => 'issued_at',
            'message' => 'Дата выдачи должна быть позже даты приёмки.',
        ],
        'repair_order_quality_rating_check' => [
            'field' => 'quality_rating',
            'message' => 'Оценка качества должна быть от 1 до 5.',
        ],
        'repair_order_client_id_fkey' => [
            'field' => 'client_id',
            'message' => 'Клиент не найден или уже удалён.',
        ],
        'repair_order_device_id_fkey' => [
            'field' => 'device_id',
            'message' => 'Устройство не найдено или уже удалено.',
        ],
        'repair_order_request_status_id_fkey' => [
            'field' => 'request_status_id',
            'message' => 'Статус заявки не найден.',
        ],
        'repair_order_accepted_employee_id_fkey' => [
            'field' => 'accepted_employee_id',
            'message' => 'Принявший сотрудник не найден.',
        ],
        'repair_order_assigned_employee_id_fkey' => [
            'field' => 'assigned_employee_id',
            'message' => 'Исполнитель не найден.',
        ],
        'repair_order_primary_order_id_fkey' => [
            'field' => 'primary_order_id',
            'message' => 'Первичная заявка не найдена.',
        ],
        'performed_work_pkey' => [
            'field' => 'work_type_id',
            'message' => 'Эта работа уже добавлена в заявку.',
        ],
        'performed_work_actual_hours_check' => [
            'field' => 'actual_hours',
            'message' => 'Фактическая длительность должна быть больше нуля.',
        ],
        'performed_work_price_at_work_check' => [
            'field' => 'price_at_work',
            'message' => 'Цена работы не может быть отрицательной.',
        ],
        'performed_work_repair_order_id_fkey' => [
            'field' => 'repair_order_id',
            'message' => 'Заявка не найдена или уже удалена.',
        ],
        'performed_work_work_type_id_fkey' => [
            'field' => 'work_type_id',
            'message' => 'Вид работы не найден.',
        ],
        'installed_part_pkey' => [
            'field' => 'part_id',
            'message' => 'Эта запчасть уже добавлена в заявку; измените количество.',
        ],
        'installed_part_qty_check' => [
            'field' => 'qty',
            'message' => 'Количество должно быть больше нуля.',
        ],
        'installed_part_price_at_install_check' => [
            'field' => 'price_at_install',
            'message' => 'Цена запчасти не может быть отрицательной.',
        ],
        'installed_part_repair_order_id_fkey' => [
            'field' => 'repair_order_id',
            'message' => 'Заявка не найдена или уже удалена.',
        ],
        'installed_part_part_id_fkey' => [
            'field' => 'part_id',
            'message' => 'Запчасть не найдена.',
        ],
        'payment_amount_check' => [
            'field' => 'amount',
            'message' => 'Сумма платежа должна быть больше нуля.',
        ],
        'payment_payment_method_check' => [
            'field' => 'payment_method',
            'message' => 'Выберите способ оплаты: наличные, карта или перевод.',
        ],
        'payment_purpose_check' => [
            'field' => 'purpose',
            'message' => 'Выберите назначение платежа: предоплата или окончательный расчёт.',
        ],
        'payment_repair_order_id_fkey' => [
            'field' => 'repair_order_id',
            'message' => 'Заявка не найдена. Возможно, она была удалена.',
        ],
        'payment_employee_id_fkey' => [
            'field' => 'employee_id',
            'message' => 'Сотрудник, принявший оплату, не найден.',
        ],
    ],

    'sqlstates' => [
        '23505' => [
            'field' => null,
            'message' => 'Такая запись уже существует. Проверьте уникальные поля.',
        ],
        '23503' => [
            'field' => null,
            'message' => 'Связанная запись не найдена или уже используется.',
        ],
        '23514' => [
            'field' => null,
            'message' => 'Данные не соответствуют ограничениям базы.',
        ],
        '23502' => [
            'field' => null,
            'message' => 'Заполните все обязательные поля.',
        ],
        '40001' => [
            'field' => null,
            'message' => 'Конфликт транзакций. Попробуйте сохранить ещё раз.',
        ],
        '40P01' => [
            'field' => null,
            'message' => 'Обнаружена блокировка. Попробуйте сохранить ещё раз.',
        ],
    ],

    'connection_message' => 'Нет связи с сервером базы данных. Проверьте подключение и повторите попытку.',
    'unknown_message' => 'Не удалось сохранить изменения. Подробности записаны в журнал.',
    'not_null_field_message' => 'Заполните обязательное поле.',
];
