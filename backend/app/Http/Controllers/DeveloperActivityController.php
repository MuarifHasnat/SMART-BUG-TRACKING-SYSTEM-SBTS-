<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeveloperActivityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $cacheKey = 'team_developers_activity_list';
        $payload = \Illuminate\Support\Facades\Cache::remember($cacheKey, 20, function () {
            $onlineCutoff = now()->subMinutes(15);
            $developers = User::query()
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
                        'avatar_url' => $developer->avatar_url,
                        'last_login_at' => $developer->last_login_at?->toIso8601String(),
                        'last_seen_at' => $developer->last_seen_at?->toIso8601String(),
                        'is_online' => $developer->last_seen_at ? $developer->last_seen_at->greaterThanOrEqualTo($onlineCutoff) : false,
                        'projects' => $developer->projects->map(fn ($project) => [
                            'id' => $project->id,
                            'name' => $project->name,
                            'key' => $project->key,
                        ])->values(),
                    ];
                });

            return [
                'data' => $developers,
                'meta' => [
                    'online_count' => $developers->where('is_online', true)->count(),
                    'developer_count' => $developers->count(),
                ],
            ];
        });

        return response()->json($payload);
    }
}
