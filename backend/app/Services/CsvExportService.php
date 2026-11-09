<?php

namespace App\Services;

use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CsvExportService
{
    /**
     * Stream issues as RFC 4180 compliant CSV binary.
     */
    public function streamIssuesCsv(?int $projectId = null): StreamedResponse
    {
        $filename = 'sbts-defects-export-' . now()->format('Y-m-d-His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return new StreamedResponse(function () use ($projectId) {
            $handle = fopen('php://output', 'w');

            // UTF-8 BOM for Microsoft Excel compatibility
            fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));

            // CSV Column Headers
            fputcsv($handle, [
                'Defect Key',
                'Title',
                'Type',
                'Status',
                'Priority',
                'Story Points',
                'Assignee Name',
                'Assignee Email',
                'Reporter Name',
                'Created At',
                'Updated At',
            ]);

            $query = Issue::query()
                ->when($projectId, fn($q) => $q->where('project_id', $projectId))
                ->with(['assignee:id,name,email', 'reporter:id,name'])
                ->orderBy('id', 'asc');

            $query->chunk(100, function ($issues) use ($handle) {
                foreach ($issues as $issue) {
                    $status = $issue->status?->value ?? $issue->status;
                    $priority = $issue->priority?->value ?? $issue->priority;
                    $type = $issue->type?->value ?? $issue->type ?? 'BUG';

                    fputcsv($handle, [
                        'BUG-' . (100 + $issue->id),
                        $issue->title,
                        $type,
                        $status,
                        $priority,
                        $issue->story_points ?? 1,
                        $issue->assignee?->name ?? 'Unassigned',
                        $issue->assignee?->email ?? 'N/A',
                        $issue->reporter?->name ?? 'System',
                        $issue->created_at ? $issue->created_at->toDateTimeString() : 'N/A',
                        $issue->updated_at ? $issue->updated_at->toDateTimeString() : 'N/A',
                    ]);
                }
            });

            fclose($handle);
        }, 200, $headers);
    }

    /**
     * Stream team workload analytics as CSV.
     */
    public function streamWorkloadCsv(?int $projectId = null): StreamedResponse
    {
        $filename = 'sbts-team-workload-' . now()->format('Y-m-d-His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return new StreamedResponse(function () use ($projectId) {
            $handle = fopen('php://output', 'w');

            // UTF-8 BOM
            fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));

            fputcsv($handle, [
                'Member ID',
                'Name',
                'Email',
                'Role',
                'Active In-Flight Issues',
                'Resolved/Closed Issues',
                'Total Assigned Issues',
            ]);

            $allIssues = Issue::query()
                ->when($projectId, fn($q) => $q->where('project_id', $projectId))
                ->get();

            $issuesByAssignee = $allIssues->groupBy('assignee_id');
            $users = User::all();

            foreach ($users as $user) {
                $userIssues = $issuesByAssignee->get($user->id, collect());
                $total = $userIssues->count();
                $role = $user->role?->value ?? $user->role;

                if ($total === 0 && !in_array($role, ['DEVELOPER', 'QA_TESTER'])) {
                    continue;
                }

                $active = $userIssues->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['OPEN', 'IN_PROGRESS', 'IN_REVIEW']))->count();
                $done = $userIssues->filter(fn($i) => in_array($i->status?->value ?? $i->status, ['RESOLVED', 'CLOSED']))->count();

                fputcsv($handle, [
                    $user->id,
                    $user->name,
                    $user->email,
                    $role,
                    $active,
                    $done,
                    $total,
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }
}
