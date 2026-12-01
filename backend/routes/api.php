<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\RepairOrderController;
use App\Http\Controllers\RequestStatusController;
use App\Http\Controllers\WorkTypeController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| REST API сервисного центра (только чтение)
|--------------------------------------------------------------------------
| Все маршруты — GET. Контроллеры не содержат SQL: запросы живут
| в app/Repositories, бизнес-правила (сортировка, пагинация) — в app/Services.
*/

Route::get('/health', [HealthController::class, 'index']);

// С1: список заявок + карточка заявки
Route::get('/repair-orders', [RepairOrderController::class, 'index']);
Route::get('/repair-orders/stats', [RepairOrderController::class, 'stats']);
Route::get('/repair-orders/{id}', [RepairOrderController::class, 'show'])->whereNumber('id');

// Справочники для фильтров и формы новой заявки
Route::get('/clients', [ClientController::class, 'index']);
Route::post('/clients', [ClientController::class, 'store']);
Route::get('/devices', [DeviceController::class, 'index']);
Route::post('/devices', [DeviceController::class, 'store']);
Route::get('/device-types', [DeviceController::class, 'types']);
Route::get('/device-models', [DeviceController::class, 'models']);
Route::get('/employees', [\App\Http\Controllers\EmployeeController::class, 'index']);
Route::get('/request-statuses', [RequestStatusController::class, 'index']);
Route::get('/work-types', [WorkTypeController::class, 'index']);

// C2: добавление заявки
Route::post('/repair-orders', [RepairOrderController::class, 'store']);

// C3: редактирование заявки
Route::patch('/repair-orders/{id}', [RepairOrderController::class, 'update'])->whereNumber('id');

// C4: preview и удаление заявки
Route::get('/repair-orders/{id}/delete-preview', [RepairOrderController::class, 'deletePreview'])->whereNumber('id');
Route::delete('/repair-orders/{id}', [RepairOrderController::class, 'destroy'])->whereNumber('id');

// Шаг 5: транзакционная выдача заявки вместе с выполненной работой
Route::post('/repair-orders/{id}/issue', [RepairOrderController::class, 'issue'])->whereNumber('id');
