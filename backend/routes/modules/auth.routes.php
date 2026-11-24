<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DeveloperActivityController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1')->name('login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/heartbeat', [AuthController::class, 'heartbeat']);
    });
});

Route::middleware('auth:sanctum')->prefix('profile')->group(function () {
    Route::get('/', [ProfileController::class, 'show']);
    Route::put('/', [ProfileController::class, 'update']);
    Route::post('/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::delete('/avatar', [ProfileController::class, 'removeAvatar']);
    Route::put('/password', [ProfileController::class, 'updatePassword']);
});

Route::middleware('auth:sanctum')->prefix('projects')->group(function () {
    Route::get('/', [ProjectController::class, 'index']);
    Route::post('/', [ProjectController::class, 'store']);
    Route::get('/{project}', [ProjectController::class, 'show']);
    Route::patch('/{project}', [ProjectController::class, 'update']);
    Route::put('/{project}', [ProjectController::class, 'update']);
    Route::get('/{project}/connected-team', [ProjectController::class, 'connectedTeam']);
    Route::get('/{project}/members', [ProjectController::class, 'getMembers']);
    Route::post('/{project}/members', [ProjectController::class, 'assignMembers']);
    Route::delete('/{project}/members/{user}', [ProjectController::class, 'removeMember']);
    Route::delete('/{project}', [ProjectController::class, 'destroy']);
});

Route::middleware('auth:sanctum')->get('/team/developers', [DeveloperActivityController::class, 'index']);

Route::middleware('auth:sanctum')->prefix('issues/{issue}/comments')->group(function () {
    Route::get('/', [CommentController::class, 'index']);
    Route::post('/', [CommentController::class, 'store'])->middleware('throttle:30,1');
    Route::delete('/{comment}', [CommentController::class, 'destroy']);
});

Route::middleware('auth:sanctum')->get('/users', function (\Illuminate\Http\Request $request) {
    $user = $request->user();
    $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;
    $users = User::query()->select('id', 'name', 'email', 'role')->orderBy('name');
    if ($role === 'DEVELOPER') {
        $projectIds = $user->projects()->pluck('projects.id');
        $users->whereHas('projects', fn ($projects) => $projects->whereIn('projects.id', $projectIds));
    }
    return response()->json([
        'data' => $users->get()
    ]);
});

Route::middleware('auth:sanctum')->get('/notifications', function (\Illuminate\Http\Request $request) {
    $projectId = $request->query('project_id');
    $user = $request->user();
    $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;
    $query = \App\Models\ActivityLog::with([
        'user:id,name,role',
        'issue:id,title,status,project_id',
        'issue.project:id,name,key'
    ])
        ->latest()
        ->take(25);

    // Project Managers, Developers, and QA Testers only receive activity tied to assigned projects
    if (in_array($role, ['DEVELOPER', 'QA_TESTER', 'PROJECT_MANAGER'], true)) {
        $assignedProjectIds = $user->projects()->pluck('projects.id');
        $query->whereHas('issue', function ($issues) use ($assignedProjectIds, $role, $user) {
            $issues->whereIn('project_id', $assignedProjectIds);
            if ($role === 'QA_TESTER') {
                $issues->where('reporter_id', $user->id);
            }
        });
    }

    if ($projectId) {
        $query->whereHas('issue', function ($sub) use ($projectId) {
            $sub->where('project_id', $projectId);
        });
    }

    $logs = $query->get()->map(function ($log) {
        $action = $log->action;
        $type = 'assignment';
        $icon = 'status';
        if (str_contains($action, 'comment')) {
            $type = 'comment';
            $icon = 'comment';
        } elseif (str_contains($action, 'status') || str_contains($action, 'moved')) {
            $type = 'status_change';
            $icon = 'status';
        } elseif (str_contains($action, 'created')) {
            $type = 'report';
            $icon = 'bug';
        }

        $author = $log->user ? $log->user->name : 'System';
        return [
            'id' => $log->id,
            'type' => $type,
            'icon' => $icon,
            'title' => ucwords(str_replace('.', ' ', $action)),
            'message' => "{$author}: {$log->details}",
            'project_name' => $log->issue?->project?->name,
            'project_key' => $log->issue?->project?->key,
            'issue_key' => $log->issue ? ($log->issue->project ? "{$log->issue->project->key}-{$log->issue->id}" : "ISSUE-{$log->issue_id}") : null,
            'time' => $log->created_at->diffForHumans(),
            'read' => false,
            'issue_id' => $log->issue_id,
            'created_at' => $log->created_at->toIso8601String(),
        ];
    });

    if ($logs->isEmpty() && !in_array($role, ['DEVELOPER', 'QA_TESTER', 'PROJECT_MANAGER'], true)) {
        $logs = collect([
            [
                'id' => 'welcome-1',
                'type' => 'status_change',
                'icon' => 'status',
                'title' => 'Workspace Activated',
                'message' => 'Smart Bug Tracking System is ready. Team activities, bug reports, and updates appear here in real-time.',
                'time' => 'Just now',
                'read' => false,
                'created_at' => now()->toIso8601String(),
            ]
        ]);
    }

    return response()->json(['data' => $logs]);
});
