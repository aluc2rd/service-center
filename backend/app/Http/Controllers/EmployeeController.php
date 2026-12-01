<?php

namespace App\Http\Controllers;

use App\Repositories\EmployeeRepository;
use Illuminate\Http\JsonResponse;

/** Сотрудники для выпадающих списков формы заявки. */
class EmployeeController extends Controller
{
    public function __construct(private readonly EmployeeRepository $employees)
    {
    }

    /** GET /api/employees?active=1 */
    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->employees->active()]);
    }
}
