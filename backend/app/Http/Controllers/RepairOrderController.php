<?php

namespace App\Http\Controllers;

use App\Http\Requests\RepairOrderFilterRequest;
use App\Services\RepairOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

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

    /** GET /api/repair-orders/warranty-candidates?device_id=... */
    public function warrantyCandidates(Request $request): JsonResponse
    {
        $data = $request->validate([
            'device_id' => ['required', 'integer', 'exists:device,device_id'],
            'exclude_order_id' => ['nullable', 'integer', 'exists:repair_order,repair_order_id'],
        ]);

        return response()->json([
            'data' => $this->service->warrantyCandidates(
                (int) $data['device_id'],
                isset($data['exclude_order_id']) ? (int) $data['exclude_order_id'] : null,
            ),
        ]);
    }

    /** GET /api/repair-orders/{id}/warranty-coverage — прошлые работы/детали. */
    public function warrantyCoverage(int $id): JsonResponse
    {
        $order = $this->service->warrantyCoverage($id);

        if ($order === null) {
            return response()->json(['error' => 'Заявка не найдена.'], 404);
        }

        return response()->json(['data' => $order]);
    }
    /** POST /api/repair-orders — C2: оформление новой заявки. */
    public function store(Request $request): JsonResponse
    {
        $activeEmployee = Rule::exists('employee', 'employee_id')
            ->where(fn ($query) => $query->where('is_active', true));

        $data = $request->validate([
            'client_id' => ['required', 'integer', 'exists:client,client_id'],
            'device_id' => ['required', 'integer', 'exists:device,device_id'],
            'request_status_id' => ['required', 'integer', 'exists:request_status,request_status_id'],
            'accepted_employee_id' => ['required', 'integer', $activeEmployee],
            'assigned_employee_id' => ['nullable', 'integer', $activeEmployee],
            'primary_order_id' => ['nullable', 'integer', 'exists:repair_order,repair_order_id'],
            'submission_method' => ['required', 'string', Rule::in(RepairOrderService::SUBMISSION_METHODS)],
            'claimed_defect' => ['required', 'string', 'min:30', 'max:4000'],
            'intake_condition' => ['nullable', 'string', 'max:2000'],
            'planned_ready_on' => ['nullable', 'date_format:Y-m-d'],
        ], [
            'client_id.required' => 'Выберите клиента.',
            'device_id.required' => 'Выберите устройство.',
            'request_status_id.required' => 'Выберите статус заявки.',
            'accepted_employee_id.required' => 'Выберите принявшего сотрудника.',
            'submission_method.required' => 'Выберите способ подачи заявки.',
            'claimed_defect.min' => 'Описание неисправности должно содержать не менее 30 символов.',
            'planned_ready_on.date_format' => 'Плановая дата должна быть в формате ГГГГ-ММ-ДД.',
        ]);

        return response()->json(['data' => $this->service->create($data)], 201);
    }

    /** PATCH /api/repair-orders/{id} — C3: редактирование заявки. */
    public function update(Request $request, int $id): JsonResponse
    {
        $activeEmployee = Rule::exists('employee', 'employee_id')
            ->where(fn ($query) => $query->where('is_active', true));

        $data = $request->validate([
            'client_id' => ['required', 'integer', 'exists:client,client_id'],
            'device_id' => ['required', 'integer', 'exists:device,device_id'],
            'request_status_id' => ['required', 'integer', 'exists:request_status,request_status_id'],
            'accepted_employee_id' => ['required', 'integer', $activeEmployee],
            'assigned_employee_id' => ['nullable', 'integer', $activeEmployee],
            'primary_order_id' => ['nullable', 'integer', 'exists:repair_order,repair_order_id'],
            'submission_method' => ['required', 'string', Rule::in(RepairOrderService::SUBMISSION_METHODS)],
            'claimed_defect' => ['required', 'string', 'min:30', 'max:4000'],
            'intake_condition' => ['nullable', 'string', 'max:2000'],
            'diagnostics_result' => ['nullable', 'string', 'max:4000'],
            'planned_ready_on' => ['nullable', 'date_format:Y-m-d'],
            'issued_at' => ['nullable', 'date'],
        ], [
            'client_id.required' => 'Выберите клиента.',
            'device_id.required' => 'Выберите устройство.',
            'request_status_id.required' => 'Выберите статус заявки.',
            'accepted_employee_id.required' => 'Выберите принявшего сотрудника.',
            'submission_method.required' => 'Выберите способ подачи заявки.',
            'claimed_defect.min' => 'Описание неисправности должно содержать не менее 30 символов.',
            'planned_ready_on.date_format' => 'Плановая дата должна быть в формате ГГГГ-ММ-ДД.',
        ]);

        $updated = $this->service->update($id, $data);

        if ($updated === null) {
            return response()->json([
                'error' => 'Запись уже удалена. Список будет обновлён.',
                'code' => 'repair_order_deleted',
            ], 404);
        }

        return response()->json(['data' => $updated]);
    }

    /** GET /api/repair-orders/{id}/delete-preview — C4: что удалится/обнулится. */
    public function deletePreview(int $id): JsonResponse
    {
        $order = $this->service->find($id);

        if ($order === null) {
            return response()->json([
                'error' => 'Запись уже удалена. Список будет обновлён.',
                'code' => 'repair_order_deleted',
            ], 404);
        }

        return response()->json([
            'data' => [
                'id' => $order['id'],
                'number' => $order['number'],
                'client' => $order['client'],
                'device' => $order['device'],
                'status' => $order['status'],
                'counts' => $this->service->deleteCounts($id),
            ],
        ]);
    }

    /** DELETE /api/repair-orders/{id} — C4: удаление по первичному ключу. */
    public function destroy(int $id): JsonResponse
    {
        if (! $this->service->delete($id)) {
            return response()->json([
                'error' => 'Запись уже удалена. Список будет обновлён.',
                'code' => 'repair_order_deleted',
            ], 404);
        }

        return response()->json(['data' => ['id' => $id]]);
    }

    /** POST /api/repair-orders/{id}/issue — шаг 5: транзакционная выдача + работа. */
    public function issue(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'work_type_id' => ['required', 'integer', 'exists:work_type,work_type_id'],
            'performed_on' => ['required', 'date_format:Y-m-d'],
            'actual_hours' => ['required', 'numeric', 'gt:0'],
            'price_at_work' => ['required', 'numeric', 'min:0'],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);

        try {
            $order = $this->service->issueWithWork($id, $data);
        } catch (\RuntimeException $e) {
            if ($e->getMessage() === 'repair_order_not_found') {
                return response()->json(['error' => 'Заявка не найдена'], 404);
            }

            throw $e;
        }

        return response()->json(['data' => $order]);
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
