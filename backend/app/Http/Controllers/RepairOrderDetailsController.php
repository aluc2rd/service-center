<?php

namespace App\Http\Controllers;

use App\Exceptions\PaymentRuleException;
use App\Services\RepairOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** E5: операции с составом заявки (работы, запчасти, оплата). */
class RepairOrderDetailsController extends Controller
{
    public function __construct(private readonly RepairOrderService $service)
    {
    }

    public function addWork(Request $request, int $id): JsonResponse
    {
        $data = $this->validateWork($request);

        return $this->respond($this->service->addWork($id, $data));
    }

    public function updateWork(Request $request, int $id, int $workTypeId): JsonResponse
    {
        $data = $this->validateWork($request);

        return $this->respond($this->service->replaceWork($id, $workTypeId, $data));
    }

    public function deleteWork(int $id, int $workTypeId): JsonResponse
    {
        if (! $this->service->deleteWork($id, $workTypeId)) {
            return $this->notFound();
        }

        return response()->json(['data' => ['id' => $id]]);
    }

    public function addPart(Request $request, int $id): JsonResponse
    {
        $data = $this->validatePart($request);

        return $this->respond($this->service->addPart($id, $data));
    }

    public function updatePart(Request $request, int $id, int $partId): JsonResponse
    {
        $data = $this->validatePart($request);

        return $this->respond($this->service->replacePart($id, $partId, $data));
    }

    public function deletePart(int $id, int $partId): JsonResponse
    {
        if (! $this->service->deletePart($id, $partId)) {
            return $this->notFound();
        }

        return response()->json(['data' => ['id' => $id]]);
    }

    public function addPayment(Request $request, int $id): JsonResponse
    {
        $data = $this->validatePayment($request);

        try {
            return $this->respond($this->service->addPayment($id, $data));
        } catch (PaymentRuleException $exception) {
            return $this->paymentError($exception);
        }
    }

    public function updatePayment(Request $request, int $id, int $paymentId): JsonResponse
    {
        $data = $this->validatePayment($request);

        try {
            return $this->respond($this->service->replacePayment($id, $paymentId, $data));
        } catch (PaymentRuleException $exception) {
            return $this->paymentError($exception);
        }
    }

    public function deletePayment(int $id, int $paymentId): JsonResponse
    {
        if (! $this->service->deletePayment($id, $paymentId)) {
            return $this->notFound();
        }

        return response()->json(['data' => ['id' => $id]]);
    }

    public function addRefund(Request $request, int $id): JsonResponse
    {
        $data = $this->validateRefund($request);

        try {
            return $this->respond($this->service->addRefund($id, $data));
        } catch (PaymentRuleException $exception) {
            return $this->paymentError($exception);
        }
    }

    /** @return array<string, mixed> */
    private function validateWork(Request $request): array
    {
        return $request->validate([
            'work_type_id' => ['required', 'integer', 'exists:work_type,work_type_id'],
            'performed_on' => ['required', 'date_format:Y-m-d'],
            'actual_hours' => ['required', 'numeric', 'gt:0'],
            'price_at_work' => ['required', 'numeric', 'min:0'],
            'warranty_voided' => ['sometimes', 'boolean'],
            'note' => ['nullable', 'string', 'max:2000'],
        ], [
            'work_type_id.required' => 'Выберите работу.',
            'performed_on.required' => 'Укажите дату выполнения.',
            'actual_hours.gt' => 'Часы должны быть больше нуля.',
            'price_at_work.min' => 'Цена не может быть отрицательной.',
        ]);
    }

    /** @return array<string, mixed> */
    private function validatePart(Request $request): array
    {
        return $request->validate([
            'part_id' => ['required', 'integer', 'exists:part,part_id'],
            'qty' => ['required', 'integer', 'min:1'],
            'price_at_install' => ['required', 'numeric', 'min:0'],
            'warranty_voided' => ['sometimes', 'boolean'],
            'installed_on' => ['required', 'date_format:Y-m-d'],
        ], [
            'part_id.required' => 'Выберите запчасть.',
            'qty.min' => 'Количество должно быть больше нуля.',
            'price_at_install.min' => 'Цена не может быть отрицательной.',
            'installed_on.required' => 'Укажите дату установки.',
        ]);
    }

    /** @return array<string, mixed> */
    private function validatePayment(Request $request): array
    {
        $activeEmployee = Rule::exists('employee', 'employee_id')
            ->where(fn ($query) => $query->where('is_active', true));

        return $request->validate([
            'employee_id' => ['required', 'integer', $activeEmployee],
            'amount' => ['required', 'numeric', 'gt:0'],
            'payment_method' => ['required', 'string', Rule::in(['наличные', 'карта', 'перевод'])],
            'purpose' => ['required', 'string', Rule::in(['предоплата', 'окончательный расчёт'])],
            'paid_at' => ['nullable', 'date'],
        ], [
            'employee_id.required' => 'Выберите сотрудника.',
            'amount.gt' => 'Сумма должна быть больше нуля.',
            'payment_method.in' => 'Недопустимый способ оплаты.',
            'purpose.in' => 'Недопустимое назначение платежа.',
        ]);
    }

    /** @return array<string, mixed> */
    private function validateRefund(Request $request): array
    {
        $activeEmployee = Rule::exists('employee', 'employee_id')
            ->where(fn ($query) => $query->where('is_active', true));

        return $request->validate([
            'employee_id' => ['required', 'integer', $activeEmployee],
            'amount' => ['required', 'numeric', 'gt:0'],
            'refund_method' => ['required', 'string', Rule::in(['наличные', 'карта', 'перевод'])],
            'refunded_at' => ['nullable', 'date'],
        ], [
            'employee_id.required' => 'Выберите сотрудника, оформившего возврат.',
            'amount.gt' => 'Сумма возврата должна быть больше нуля.',
            'refund_method.in' => 'Недопустимый способ возврата.',
        ]);
    }

    /** @param array<string, mixed>|null $order */
    private function respond(?array $order): JsonResponse
    {
        if ($order === null) {
            return $this->notFound();
        }

        return response()->json(['data' => $order]);
    }

    private function notFound(): JsonResponse
    {
        return response()->json(['error' => 'Запись не найдена'], 404);
    }

    private function paymentError(PaymentRuleException $exception): JsonResponse
    {
        $status = $exception->rule === 'repair_order_not_found' ? 404 : 422;

        return response()->json([
            'error' => $exception->getMessage(),
            'code' => $exception->rule,
        ], $status);
    }
}
