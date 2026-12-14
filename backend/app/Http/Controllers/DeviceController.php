<?php

namespace App\Http\Controllers;

use App\Repositories\DeviceRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Устройства, принятые в ремонт. */
class DeviceController extends Controller
{
    public function __construct(private readonly DeviceRepository $devices)
    {
    }

    /** POST /api/devices — C2/A2: регистрация нового устройства. */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'serial_number' => ['nullable', 'string', 'max:100', 'unique:device,serial_number'],
            'device_model_id' => ['required', 'integer', 'exists:device_model,device_model_id'],
            'produced_year' => ['nullable', 'integer', 'min:1990', 'max:2100'],
            'note' => ['nullable', 'string', 'max:1000'],
        ], [
            'serial_number.unique' => 'Устройство с таким серийным номером уже зарегистрировано.',
            'produced_year.min' => 'Год выпуска не может быть раньше 1990.',
        ]);

        return response()->json(['data' => $this->devices->create($data)], 201);
    }

    /** GET /api/device-models?device_type_id=... — модели для каскадного списка. */
    public function models(Request $request): JsonResponse
    {
        $data = $request->validate([
            'device_type_id' => ['nullable', 'integer', 'min:1'],
        ]);

        return response()->json([
            'data' => $this->devices->models(isset($data['device_type_id']) ? (int) $data['device_type_id'] : null),
        ]);
    }

    /** GET /api/devices */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'device_type_id' => ['nullable', 'integer', 'min:1'],
            'manufacturer' => ['nullable', 'string', 'max:100'],
            'available_only' => ['nullable'],
            'sort' => ['nullable', 'string', Rule::in(['model', 'manufacturer', 'produced_year', 'serial_number'])],
            'order' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $page = max(1, (int) ($filters['page'] ?? 1));
        $perPage = min(max((int) ($filters['per_page'] ?? 15), 1), 100);
        $filters['available_only'] = filter_var(
            $filters['available_only'] ?? false,
            FILTER_VALIDATE_BOOLEAN
        );

        return response()->json(
            $this->devices->paginate(
                $filters,
                $filters['sort'] ?? null,
                $filters['order'] ?? null,
                $page,
                $perPage,
            )
        );
    }

    /** GET /api/device-types — справочник типов устройств для фильтра. */
    public function types(): JsonResponse
    {
        return response()->json(['data' => $this->devices->types()]);
    }
}
