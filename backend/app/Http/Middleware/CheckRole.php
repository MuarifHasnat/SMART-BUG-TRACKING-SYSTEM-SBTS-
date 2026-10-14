<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $role = $user?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;

        abort_unless($user && in_array($role, $roles, true), 403, 'You are not allowed to perform this action.');

        return $next($request);
    }
}
