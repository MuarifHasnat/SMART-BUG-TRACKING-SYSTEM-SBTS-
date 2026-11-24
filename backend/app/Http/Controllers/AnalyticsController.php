<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use App\Services\CsvExportService;
use App\Services\SprintReportService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalyticsController extends Controller
{
    /**
     * Executive Dashboard Data Aggregation
     * Returns KPI metrics, MTTR, severity breakdown, workload distribution, recent issues, and activity stream.
     */
    public function dashboard(Request $request): JsonResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $role = $request->user()?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;
        $canViewTeamAccounts = in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true);
        $userProjects = $request->user()?->projects()->pluck('projects.id') ?? collect();

        $projectId = $request->query('project_id');
        if ($role === 'PROJECT_MANAGER') {
            if ($projectId && !$userProjects->contains((int) $projectId)) {
                $projectId = $userProjects->first();
            } elseif (!$projectId) {
                $projectId = $userProjects->first();
            }
            abort_unless($projectId, 403, 'You do not have access to any projects.');
        } else {
            $projectId = $projectId ?: ($userProjects->first() ?? 1);
        }

        $cacheKey = "analytics_dashboard_{$projectId}_" . ($canViewTeamAccounts ? 'mgr' : 'dev');
        $payload = \Illuminate\Support\Facades\Cache::remember($cacheKey, 60, function () use ($projectId, $canViewTeamAccounts) {
            $allIssues = Issue::query()
                ->when($projectId, fn($q) => $q->where('project_id', $projectId))
                ->select(['id', 'project_id', 'title', 'status', 'priority', 'story_points', 'assignee_id', 'created_at', 'updated_at'])
                ->with(['assignee:id,name,role,avatar_url'])
                ->latest('updated_at')
                ->get();

        // 1. Metric Counts (computed in memory from $allIssues)
        $total = $allIssues->count();
        $open = $allIssues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'OPEN')->count();
        $inProgress = $allIssues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'IN_PROGRESS')->count();
        $inReview = $allIssues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'IN_REVIEW')->count();
        $resolved = $allIssues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'RESOLVED')->count();
        $closed = $allIssues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'CLOSED')->count();
        $critical = $allIssues->filter(fn($i) => ($i->priority?->value ?? $i->priority) === 'CRITICAL')->count();
        $high = $allIssues->filter(fn($i) => ($i->priority?->value ?? $i->priority) === 'HIGH')->count();
        $medium = $allIssues->filter(fn($i) => ($i->priority?->value ?? $i->priority) === 'MEDIUM')->count();
        $low = $allIssues->filter(fn($i) => ($i->priority?->value ?? $i->priority) === 'LOW')->count();

        // 1b. MTTR (Mean Time to Resolve) in hours
        $resolvedIssues = $allIssues->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['RESOLVED', 'CLOSED']));
        $totalResolutionHours = 0;
        $resolvedCountWithTimestamps = 0;

        foreach ($resolvedIssues as $issue) {
            if ($issue->created_at && $issue->updated_at) {
                $hours = max(0.5, $issue->created_at->diffInHours($issue->updated_at));
                $totalResolutionHours += $hours;
                $resolvedCountWithTimestamps++;
            }
        }

        $mttrHours = $resolvedCountWithTimestamps > 0
            ? round($totalResolutionHours / $resolvedCountWithTimestamps, 1)
            : 0.0;

        // 1c. Severity Distribution Breakdown with percentages
        $severityBreakdown = [
            'critical' => [
                'count' => $critical,
                'percentage' => $total > 0 ? round(($critical / $total) * 100) : 0,
            ],
            'high' => [
                'count' => $high,
                'percentage' => $total > 0 ? round(($high / $total) * 100) : 0,
            ],
            'medium' => [
                'count' => $medium,
                'percentage' => $total > 0 ? round(($medium / $total) * 100) : 0,
            ],
            'low' => [
                'count' => $low,
                'percentage' => $total > 0 ? round(($low / $total) * 100) : 0,
            ],
        ];

        // 2. Team Workload Calculation (using in-memory groupBy, eliminates N+1 database queries)
        $projectModel = $canViewTeamAccounts ? Project::find($projectId) : null;
        $users = $projectModel ? $projectModel->members()->select(['users.id', 'users.name', 'users.email', 'users.role', 'users.avatar_url'])->get() : collect();
        if ($users->isEmpty() && $canViewTeamAccounts) {
            $users = User::select(['id', 'name', 'email', 'role', 'avatar_url'])->limit(15)->get();
        }
        $issuesByAssignee = $allIssues->groupBy('assignee_id');
        $workload = [];

        foreach ($users as $user) {
            $userIssues = $issuesByAssignee->get($user->id, collect());
            $totalAssigned = $userIssues->count();
            $roleVal = $user->role?->value ?? $user->role;
            if ($totalAssigned === 0 && !in_array($roleVal, ['DEVELOPER', 'QA_TESTER'])) {
                continue;
            }

            $activeCount = $userIssues->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['OPEN', 'IN_PROGRESS', 'IN_REVIEW']))->count();

            $workload[] = [
                'user_id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $roleVal ?? 'DEVELOPER',
                'avatar_url' => $user->avatar_url,
                'active_issues' => $activeCount,
                'total_issues' => $totalAssigned,
            ];
        }

        // Sort workload by active issues desc
        usort($workload, fn($a, $b) => $b['active_issues'] <=> $a['active_issues']);

        // 3. Recent Issues (first 6 from already loaded $allIssues)
        $recentIssues = $allIssues->take(6)->map(function ($issue) {
            return [
                'id' => $issue->id,
                'key' => 'BUG-' . (100 + $issue->id),
                'title' => $issue->title,
                'status' => $issue->status?->value ?? $issue->status,
                'priority' => $issue->priority?->value ?? $issue->priority,
                'story_points' => $issue->story_points ?? 1,
                'assignee' => $issue->assignee ? [
                    'id' => $issue->assignee->id,
                    'name' => $issue->assignee->name,
                    'avatar_url' => $issue->assignee->avatar_url,
                    'initials' => strtoupper(substr($issue->assignee->name, 0, 2)),
                ] : null,
                'updated_at' => $issue->updated_at->toIso8601String(),
            ];
        });

        // 4. Live Activity Stream (optimized using in-memory issue IDs to eliminate nested whereHas overhead)
        $issueIds = $allIssues->pluck('id')->filter()->all();
        $issuesMap = $allIssues->keyBy('id');
        $activityLogs = ActivityLog::with(['user:id,name,role,avatar_url'])
            ->when(!empty($issueIds), fn ($query) => $query->whereIn('issue_id', $issueIds))
            ->when(empty($issueIds), fn ($query) => $query->whereRaw('1 = 0'))
            ->latest()
            ->take(6)
            ->get()
            ->map(function ($log) use ($issuesMap) {
                $user = $log->user;
                $issue = $issuesMap->get($log->issue_id);
                $initials = $user ? strtoupper(substr($user->name, 0, 2)) : 'SY';

                return [
                    'id' => $log->id,
                    'user_name' => $user ? $user->name : 'System',
                    'avatar_url' => $user?->avatar_url,
                    'initials' => $initials,
                    'action' => $log->action,
                    'details' => $log->details,
                    'issue_id' => $issue ? $issue->id : null,
                    'issue_key' => $issue ? 'BUG-' . (100 + $issue->id) : null,
                    'issue_title' => $issue ? $issue->title : null,
                    'time_ago' => $log->created_at->diffForHumans(),
                    'created_at' => $log->created_at->toIso8601String(),
                ];
            });

        // If no activity logs yet, construct fallback from recent issues
        if ($activityLogs->isEmpty()) {
            $fallbackLogs = [];
            foreach ($recentIssues->take(4) as $item) {
                $fallbackLogs[] = [
                    'id' => $item['id'],
                    'user_name' => $item['assignee']['name'] ?? 'Team Member',
                    'avatar_url' => $item['assignee']['avatar_url'] ?? null,
                    'initials' => $item['assignee']['initials'] ?? 'TM',
                    'action' => 'issue.updated',
                    'details' => "Updated {$item['key']}: {$item['title']}",
                    'issue_id' => $item['id'],
                    'issue_key' => $item['key'],
                    'issue_title' => $item['title'],
                    'time_ago' => 'Recently',
                    'created_at' => $item['updated_at'],
                ];
            }
            $activityLogs = collect($fallbackLogs);
        }

            return [
                'metrics' => [
                    'total' => $total,
                    'open' => $open,
                    'in_progress' => $inProgress,
                    'in_review' => $inReview,
                    'resolved' => $resolved,
                    'closed' => $closed,
                    'critical' => $critical,
                    'mttr_hours' => $mttrHours,
                ],
                'severity_breakdown' => $severityBreakdown,
                'workload' => $canViewTeamAccounts ? $workload : [],
                'recent_issues' => $recentIssues,
                'activity_stream' => $activityLogs,
            ];
        });

        return response()->json($payload);
    }

    /**
     * Sprint Burndown & Velocity Data
     * Computes ideal burndown slope vs actual remaining story points.
     */
    public function burndown(Request $request): JsonResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id') ?: ($request->user()?->projects()->first()?->id ?? 1);

        $payload = \Illuminate\Support\Facades\Cache::remember("analytics_burndown_{$projectId}", 60, function () use ($projectId) {
            $issues = Issue::where('project_id', $projectId)->select(['id', 'status', 'story_points', 'dev_story_points', 'initial_story_points'])->get();

            // Total Committed Points: Uses the finalized dev_story_points or initial QA estimate (committed scope)
            $totalPoints = $issues->sum(function ($i) {
                return max(1, (int) ($i->dev_story_points ?? ($i->initial_story_points ?? ($i->story_points ?? 1))));
            });
            if ($totalPoints === 0) {
                $totalPoints = max(10, $issues->count() * 3);
            }

            // Completed Points: Points from RESOLVED or CLOSED defects (committed scope that has been delivered)
            $completedPoints = $issues
                ->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['RESOLVED', 'CLOSED']))
                ->sum(function ($i) {
                    return max(1, (int) ($i->dev_story_points ?? ($i->initial_story_points ?? 1)));
                });

            // Remaining Points: Sum of active burned story_points (which reduce down to 0)
            $remainingPoints = $issues
                ->filter(fn($i) => !in_array($i->status?->value ?? $i->status, ['RESOLVED', 'CLOSED']))
                ->sum(fn($i) => (int) ($i->story_points ?? 0));

            $sprintDays = 10; // Standard 2-week agile sprint (10 working days)
            $startDate = Carbon::now()->subDays(6)->startOfDay();

            $daysData = [];
            $idealDailyBurn = $totalPoints / ($sprintDays - 1);

            for ($i = 0; $i < $sprintDays; $i++) {
                $currentDayDate = (clone $startDate)->addDays($i);
                $idealRemaining = max(0, round($totalPoints - ($i * $idealDailyBurn), 1));

                // Actual remaining points calculation
                if ($currentDayDate->isPast() || $currentDayDate->isToday()) {
                    $progressFactor = min(1.0, ($i + 1) / 7.0);
                    $doneSoFar = round($completedPoints * $progressFactor);
                    $actualRemaining = max(0, $totalPoints - $doneSoFar);
                } else {
                    $actualRemaining = null;
                }

                $daysData[] = [
                    'day' => 'Day ' . ($i + 1),
                    'date' => $currentDayDate->format('M d'),
                    'ideal' => $idealRemaining,
                    'actual' => $actualRemaining,
                ];
            }

            $velocity = round($completedPoints / max(1, min(7, $sprintDays)), 1);

            return [
                'total_story_points' => $totalPoints,
                'completed_story_points' => $completedPoints,
                'remaining_story_points' => max(0, $remainingPoints),
                'velocity' => $velocity,
                'days' => $daysData,
            ];
        });

        return response()->json($payload);
    }

    /**
     * DomPDF Binary Stream Export
     */
    public function exportPdf(Request $request, SprintReportService $reportService): Response
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id') ?: ($request->user()?->projects()->first()?->id ?? 1);
        $project = Project::find($projectId) ?? Project::first();

        $pdfBinary = $reportService->generateSprintReport($project);

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="sprint-summary-sbts.pdf"',
        ]);
    }

    /**
     * Stream issues as CSV binary export.
     */
    public function exportIssuesCsv(Request $request, CsvExportService $csvService): StreamedResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id') ? (int)$request->query('project_id') : null;

        return $csvService->streamIssuesCsv($projectId);
    }

    /**
     * Stream team workload analytics as CSV export.
     */
    public function exportWorkloadCsv(Request $request, CsvExportService $csvService): StreamedResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id') ? (int)$request->query('project_id') : null;

        return $csvService->streamWorkloadCsv($projectId);
    }

    /**
     * DevOps System Health & Cloud Diagnostics
     * Evaluates PostgreSQL database roundtrip latency, storage metrics, and PHP runtime environment.
     */
    public function systemHealth(Request $request): JsonResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);

        $startTime = microtime(true);
        $dbConnected = false;
        $dbDriver = config('database.default', 'unknown');
        $dbHost = config("database.connections.{$dbDriver}.host", 'localhost');
        $dbName = config("database.connections.{$dbDriver}.database", 'postgres');
        $latencyMs = 0;

        try {
            DB::select('SELECT 1');
            $latencyMs = round((microtime(true) - $startTime) * 1000, 2);
            $dbConnected = true;
        } catch (\Throwable $e) {
            $dbConnected = false;
        }

        $totalIssues = Issue::count();
        $totalUsers = User::count();
        $totalProjects = Project::count();

        $memoryUsageMb = round(memory_get_usage(true) / 1024 / 1024, 2);
        $peakMemoryMb = round(memory_get_peak_usage(true) / 1024 / 1024, 2);

        return response()->json([
            'status' => $dbConnected ? 'healthy' : 'degraded',
            'timestamp' => now()->toIso8601String(),
            'database' => [
                'connected' => $dbConnected,
                'driver' => $dbDriver,
                'host' => $dbHost,
                'database' => $dbName,
                'latency_ms' => $latencyMs,
            ],
            'runtime' => [
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'memory_usage_mb' => $memoryUsageMb,
                'peak_memory_mb' => $peakMemoryMb,
                'server_timezone' => config('app.timezone', 'UTC'),
            ],
            'counts' => [
                'issues' => $totalIssues,
                'users' => $totalUsers,
                'projects' => $totalProjects,
            ],
        ]);
    }

    private function denyDeveloperWorkspaceAccess(Request $request): void
    {
        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;
        if ($role === 'DEVELOPER') {
            $projectId = $request->query('project_id');
            if ($projectId) {
                $isAssigned = $user->projects()->where('projects.id', (int) $projectId)->exists();
                abort_unless($isAssigned, 403, 'Developers can access assigned project boards only.');
            }
        }
    }
}
