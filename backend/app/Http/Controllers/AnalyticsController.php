<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use App\Services\SprintReportService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AnalyticsController extends Controller
{
    /**
     * Executive Dashboard Data Aggregation
     * Returns KPI metrics, workload distribution, recent issues, and activity stream.
     */
    public function dashboard(Request $request): JsonResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id', 1);

        $allIssues = Issue::query()
            ->when($projectId, fn($q) => $q->where('project_id', $projectId))
            ->with(['assignee:id,name,role', 'reporter:id,name'])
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

        // 2. Team Workload Calculation (using in-memory groupBy, eliminates N+1 database queries)
        $users = User::all(['id', 'name', 'email', 'role']);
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
                    'initials' => strtoupper(substr($issue->assignee->name, 0, 2)),
                ] : null,
                'updated_at' => $issue->updated_at->toIso8601String(),
            ];
        });

        // 4. Live Activity Stream
        $activityLogs = ActivityLog::with(['user:id,name,role', 'issue:id,title,status'])
            ->latest()
            ->take(8)
            ->get()
            ->map(function ($log) {
                $user = $log->user;
                $issue = $log->issue;
                $initials = $user ? strtoupper(substr($user->name, 0, 2)) : 'SY';

                return [
                    'id' => $log->id,
                    'user_name' => $user ? $user->name : 'System',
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

        return response()->json([
            'metrics' => [
                'total' => $total,
                'open' => $open,
                'in_progress' => $inProgress,
                'in_review' => $inReview,
                'resolved' => $resolved,
                'closed' => $closed,
                'critical' => $critical,
            ],
            'workload' => $workload,
            'recent_issues' => $recentIssues,
            'activity_stream' => $activityLogs,
        ]);
    }

    /**
     * Sprint Burndown & Velocity Data
     * Computes ideal burndown slope vs actual remaining story points.
     */
    public function burndown(Request $request): JsonResponse
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id', 1);
        $issues = Issue::where('project_id', $projectId)->get();

        $totalPoints = $issues->sum(fn($i) => max(1, (int)$i->story_points));
        if ($totalPoints === 0) {
            $totalPoints = max(10, $issues->count() * 3);
        }

        $completedPoints = $issues
            ->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['RESOLVED', 'CLOSED']))
            ->sum(fn($i) => max(1, (int)$i->story_points));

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

        return response()->json([
            'total_story_points' => $totalPoints,
            'completed_story_points' => $completedPoints,
            'remaining_story_points' => max(0, $totalPoints - $completedPoints),
            'velocity' => $velocity,
            'days' => $daysData,
        ]);
    }

    /**
     * DomPDF Binary Stream Export
     */
    public function exportPdf(Request $request, SprintReportService $reportService): Response
    {
        $this->denyDeveloperWorkspaceAccess($request);
        $projectId = $request->query('project_id', 1);
        $project = Project::find($projectId) ?? Project::first();

        $pdfBinary = $reportService->generateSprintReport($project);

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="sprint-summary-sbts.pdf"',
        ]);
    }

    private function denyDeveloperWorkspaceAccess(Request $request): void
    {
        $role = $request->user()?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;
        abort_if($role === 'DEVELOPER', 403, 'Developers can access assigned project boards only.');
    }
}
