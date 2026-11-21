<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeveloperActivityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $role = $request->user()?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;
        abort_unless(in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true), 403, 'Only project managers can view the developer directory.');

        $onlineCutoff = now()->subMinutes(3);
        $developers = User::query()
            ->whereIn('role', ['DEVELOPER', 'QA_TESTER', 'PROJECT_MANAGER'])
            ->with('projects:id,name,key')
            ->orderBy('name')
            ->get()
            ->map(function (User $developer) use ($onlineCutoff) {
                $roleVal = $developer->role instanceof \BackedEnum ? $developer->role->value : $developer->role;
                return [
                    'id' => $developer->id,
                    'name' => $developer->name,
                    'email' => $developer->email,
                    'role' => $roleVal,
                    'last_login_at' => $developer->last_login_at?->toIso8601String(),
                    'last_seen_at' => $developer->last_seen_at?->toIso8601String(),
                    'is_online' => $developer->last_seen_at?->greaterThanOrEqualTo($onlineCutoff) ?? false,
                    'projects' => $developer->projects->map(fn ($project) => [
                        'id' => $project->id,
                        'name' => $project->name,
                        'key' => $project->key,
                    ])->values(),
                ];
            });

        return response()->json([
            'data' => $developers,
            'meta' => [
                'online_count' => $developers->where('is_online', true)->count(),
                'developer_count' => $developers->count(),
            ],
        ]);
    }
}
