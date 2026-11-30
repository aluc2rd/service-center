<?php

namespace App\Http\Controllers;

use App\Repositories\WorkTypeRepository;
use Illuminate\Http\JsonResponse;

/** Справочник видов работ. */
class WorkTypeController extends Controller
{
    public function __construct(private readonly WorkTypeRepository $workTypes)
    {
    }

    /** GET /api/work-types */
    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->workTypes->all()]);
    }
}
