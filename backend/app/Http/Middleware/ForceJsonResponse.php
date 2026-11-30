<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * API всегда отвечает JSON.
 *
 * Без этого Laravel на ошибки валидации (и 404) отдаёт редирект/HTML,
 * если клиент не прислал "Accept: application/json" — для REST API это неверно.
 */
class ForceJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->headers->set('Accept', 'application/json');

        return $next($request);
    }
}
