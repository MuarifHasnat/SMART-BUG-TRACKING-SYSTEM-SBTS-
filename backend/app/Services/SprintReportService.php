<?php

namespace App\Services;

use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Support\Facades\View;

class SprintReportService
{
    /**
     * Generate binary PDF content for a project sprint report
     */
    public function generateSprintReport(?Project $project = null): string
    {
        $project = $project ?? Project::first() ?? new Project(['name' => 'SBTS Workspace', 'key' => 'SBTS']);

        $issues = Issue::where('project_id', $project->id)
            ->with(['assignee', 'reporter'])
            ->orderBy('id', 'asc')
            ->get();

        $totalIssues = $issues->count();
        $openCount = $issues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'OPEN')->count();
        $inProgressCount = $issues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'IN_PROGRESS')->count();
        $inReviewCount = $issues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'IN_REVIEW')->count();
        $resolvedCount = $issues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'RESOLVED')->count();
        $closedCount = $issues->filter(fn($i) => ($i->status?->value ?? $i->status) === 'CLOSED')->count();
        $criticalCount = $issues->filter(fn($i) => ($i->priority?->value ?? $i->priority) === 'CRITICAL')->count();

        $metrics = [
            'total' => $totalIssues,
            'open' => $openCount,
            'in_progress' => $inProgressCount,
            'in_review' => $inReviewCount,
            'resolved' => $resolvedCount,
            'closed' => $closedCount,
            'critical' => $criticalCount,
        ];

        // Story points and velocity
        $totalPoints = $issues->sum(fn($i) => max(1, (int)$i->story_points));
        if ($totalPoints === 0) {
            $totalPoints = max(10, $totalIssues * 3);
        }
        $completedPoints = $issues
            ->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['RESOLVED', 'CLOSED']))
            ->sum(fn($i) => max(1, (int)$i->story_points));

        $velocity = [
            'total_points' => $totalPoints,
            'completed_points' => $completedPoints,
            'remaining_points' => max(0, $totalPoints - $completedPoints),
            'completion_percentage' => round(($completedPoints / max(1, $totalPoints)) * 100),
            'daily_velocity' => round($completedPoints / 7, 1),
        ];

        // Workload
        $users = User::all();
        $workload = [];
        foreach ($users as $user) {
            $userIssues = $issues->where('assignee_id', $user->id);
            $activeCount = $userIssues->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['OPEN', 'IN_PROGRESS', 'IN_REVIEW']))->count();
            if ($userIssues->count() > 0 || in_array($user->role?->value ?? $user->role, ['DEVELOPER', 'QA_TESTER'])) {
                $workload[] = [
                    'name' => $user->name,
                    'role' => $user->role?->value ?? $user->role ?? 'DEVELOPER',
                    'active_issues' => $activeCount,
                    'total_issues' => $userIssues->count(),
                ];
            }
        }

        $viewData = [
            'project' => $project,
            'issues' => $issues,
            'metrics' => $metrics,
            'velocity' => $velocity,
            'workload' => $workload,
        ];

        $html = View::make('reports.sprint-pdf', $viewData)->render();

        // 1. Barryvdh Facade check
        if (class_exists(Pdf::class)) {
            return Pdf::loadHTML($html)->setPaper('a4', 'portrait')->output();
        }

        // 2. Direct Dompdf library check
        if (class_exists(Dompdf::class)) {
            $options = new Options();
            $options->set('isRemoteEnabled', true);
            $options->set('defaultFont', 'Helvetica');
            $dompdf = new Dompdf($options);
            $dompdf->loadHtml($html);
            $dompdf->setPaper('a4', 'portrait');
            $dompdf->render();
            return $dompdf->output();
        }

        // 3. Fallback: return HTML formatted document
        return $html;
    }
}
