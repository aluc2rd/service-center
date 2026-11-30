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

    /** GET /api/devices */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'device_type_id' => ['nullable', 'integer', 'min:1'],
            'manufacturer' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string', Rule::in(['model', 'manufacturer', 'produced_year', 'serial_number'])],
            'order' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $page = max(1, (int) ($filters['page'] ?? 1));
        $perPage = min(max((int) ($filters['per_page'] ?? 15), 1), 100);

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
