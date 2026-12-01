<?php

namespace App\Http\Controllers;

use App\Repositories\PartRepository;
use Illuminate\Http\JsonResponse;

/** Справочник запчастей для формы E5. */
class PartController extends Controller
{
    public function __construct(private readonly PartRepository $parts)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->parts->all()]);
    }
}
