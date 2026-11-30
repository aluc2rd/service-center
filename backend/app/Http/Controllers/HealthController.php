<?php

namespace App\Http\Controllers;

use App\Repositories\HealthRepository;
use Illuminate\Http\JsonResponse;

/** Проверка соединения с БД от имени роли приложения. */
class HealthController extends Controller
{
    public function __construct(private readonly HealthRepository $health)
    {
    }

    /** GET /api/health */
    public function index(): JsonResponse
    {
        return response()->json($this->health->info());
    }
}
