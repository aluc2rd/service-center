<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\PartController;
use App\Http\Controllers\RepairOrderController;
use App\Http\Controllers\RepairOrderDetailsController;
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
Route::get('/repair-orders/warranty-candidates', [RepairOrderController::class, 'warrantyCandidates']);
Route::get('/repair-orders/{id}/warranty-coverage', [RepairOrderController::class, 'warrantyCoverage'])->whereNumber('id');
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
Route::get('/parts', [PartController::class, 'index']);

// C2: добавление заявки
Route::post('/repair-orders', [RepairOrderController::class, 'store']);

// C3: редактирование заявки
Route::patch('/repair-orders/{id}', [RepairOrderController::class, 'update'])->whereNumber('id');

// C4: preview и удаление заявки
Route::get('/repair-orders/{id}/delete-preview', [RepairOrderController::class, 'deletePreview'])->whereNumber('id');
Route::delete('/repair-orders/{id}', [RepairOrderController::class, 'destroy'])->whereNumber('id');

// Шаг 5: транзакционная выдача заявки вместе с выполненной работой
Route::post('/repair-orders/{id}/issue', [RepairOrderController::class, 'issue'])->whereNumber('id');

// E5: работы, запчасти и оплата состава заявки
Route::post('/repair-orders/{id}/works', [RepairOrderDetailsController::class, 'addWork'])->whereNumber('id');
Route::patch('/repair-orders/{id}/works/{workTypeId}', [RepairOrderDetailsController::class, 'updateWork'])->whereNumber(['id', 'workTypeId']);
Route::delete('/repair-orders/{id}/works/{workTypeId}', [RepairOrderDetailsController::class, 'deleteWork'])->whereNumber(['id', 'workTypeId']);

Route::post('/repair-orders/{id}/parts', [RepairOrderDetailsController::class, 'addPart'])->whereNumber('id');
Route::patch('/repair-orders/{id}/parts/{partId}', [RepairOrderDetailsController::class, 'updatePart'])->whereNumber(['id', 'partId']);
Route::delete('/repair-orders/{id}/parts/{partId}', [RepairOrderDetailsController::class, 'deletePart'])->whereNumber(['id', 'partId']);

Route::post('/repair-orders/{id}/payments', [RepairOrderDetailsController::class, 'addPayment'])->whereNumber('id');
Route::post('/repair-orders/{id}/refunds', [RepairOrderDetailsController::class, 'addRefund'])->whereNumber('id');
Route::patch('/repair-orders/{id}/payments/{paymentId}', [RepairOrderDetailsController::class, 'updatePayment'])->whereNumber(['id', 'paymentId']);
Route::delete('/repair-orders/{id}/payments/{paymentId}', [RepairOrderDetailsController::class, 'deletePayment'])->whereNumber(['id', 'paymentId']);
