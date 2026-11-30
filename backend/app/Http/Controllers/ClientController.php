<?php

namespace App\Http\Controllers;

use App\Repositories\ClientRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Клиенты сервисного центра. */
class ClientController extends Controller
{
    public function __construct(private readonly ClientRepository $clients)
    {
    }

    /** GET /api/clients */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string', Rule::in(['last_name', 'registered_at', 'city'])],
            'order' => ['nullable', 'string', Rule::in(['asc', 'desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $page = max(1, (int) ($filters['page'] ?? 1));
        $perPage = min(max((int) ($filters['per_page'] ?? 15), 1), 100);

        return response()->json(
            $this->clients->paginate(
                $filters,
                $filters['sort'] ?? null,
                $filters['order'] ?? null,
                $page,
                $perPage,
            )
        );
    }
}
