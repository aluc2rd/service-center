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

// Справочники для фильтров
Route::get('/clients', [ClientController::class, 'index']);
Route::get('/devices', [DeviceController::class, 'index']);
Route::get('/device-types', [DeviceController::class, 'types']);
Route::get('/request-statuses', [RequestStatusController::class, 'index']);
Route::get('/work-types', [WorkTypeController::class, 'index']);
