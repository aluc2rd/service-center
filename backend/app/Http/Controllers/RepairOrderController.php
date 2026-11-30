<?php

namespace App\Http\Controllers;

use App\Http\Requests\RepairOrderFilterRequest;
use App\Services\RepairOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Заявки на ремонт. SQL находится в RepairOrderRepository,
 * здесь только приём запроса и формирование ответа.
 */
class RepairOrderController extends Controller
{
    public function __construct(private readonly RepairOrderService $service)
    {
    }

    /** GET /api/repair-orders — список с фильтрами, сортировкой и пагинацией. */
    public function index(RepairOrderFilterRequest $request): JsonResponse
    {
        return response()->json(
            $this->service->list($request->validated())
        );
    }

    /** GET /api/repair-orders/stats — агрегаты для экрана статистики. */
    public function stats(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'received_from' => ['nullable', 'date_format:Y-m-d'],
            'received_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:received_from'],
        ]);

        return response()->json($this->service->stats($filters));
    }
    /** GET /api/repair-orders/{id} — карточка заявки. */
    public function show(int $id): JsonResponse
    {
        $order = $this->service->find($id);

        if ($order === null) {
            return response()->json(['error' => 'Заявка не найдена'], 404);
        }

        return response()->json(['data' => $order]);
    }
}
