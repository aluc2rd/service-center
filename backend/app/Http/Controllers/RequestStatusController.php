<?php

namespace App\Http\Controllers;

use App\Repositories\RequestStatusRepository;
use Illuminate\Http\JsonResponse;

/** Справочник статусов заявки. */
class RequestStatusController extends Controller
{
    public function __construct(private readonly RequestStatusRepository $statuses)
    {
    }

    /** GET /api/request-statuses */
    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->statuses->all()]);
    }
}
