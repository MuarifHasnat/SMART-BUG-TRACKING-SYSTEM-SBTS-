<?php

namespace App\Http\Controllers;

use App\Events\IssueMovedEvent;
use App\Enums\IssueStatus;
use App\Http\Requests\StoreIssueRequest;
use App\Http\Requests\UpdateIssueStatusRequest;
use App\Http\Resources\IssueResource;
use App\Models\ActivityLog;
use App\Models\Issue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Enum;
use Throwable;

class IssueController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $projectId = $request->query('project_id');
        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;

        if (in_array($role, ['DEVELOPER', 'QA_TESTER'], true)) {
            $assignedProjectIds = $user->projects()->pluck('projects.id');
            abort_if($projectId && !$assignedProjectIds->contains((int) $projectId), 403, 'You can only view issues in projects assigned to you.');
        }

        $issues = Issue::with(['assignee', 'reporter'])
            ->when($projectId, fn($q) => $q->where('project_id', $projectId))
            ->when(in_array($role, ['DEVELOPER', 'QA_TESTER'], true) && !$projectId, fn($q) => $q->whereIn('project_id', $assignedProjectIds))
            ->orderBy('order_index', 'asc')
            ->get();

        return response()->json([
            'data' => IssueResource::collection($issues)
        ]);
    }

    public function store(StoreIssueRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $this->authorizeProjectId($request, (int) $validated['project_id']);

        $assigneeId = $validated['assignee_id'] ?? null;
        if (!$assigneeId && !empty($validated['assignee'])) {
            if (is_numeric($validated['assignee'])) {
                $assigneeId = (int) $validated['assignee'];
            } else {
                $matchedUser = \App\Models\User::where('name', 'ILIKE', trim($validated['assignee']))->first();
                $assigneeId = $matchedUser?->id;
            }
        }
        $validated['assignee_id'] = $assigneeId;
        unset($validated['assignee']);

        if ($assigneeId) {
            $user = $request->user();
            $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;
            abort_unless($role === 'QA_TESTER', 403, 'Only testers can assign issues.');

            $isAssignedDeveloper = \App\Models\Project::findOrFail($validated['project_id'])->members()
                ->where('users.id', $assigneeId)
                ->where('users.role', 'DEVELOPER')
                ->exists();
            abort_unless($isAssignedDeveloper, 422, 'Choose a developer assigned to this project.');
        }

        $maxIndex = Issue::where('project_id', $validated['project_id'])
            ->where('status', $validated['status'] ?? 'OPEN')
            ->max('order_index');

        $issue = Issue::create([
            ...$validated,
            'reporter_id' => $request->user()->id,
            'order_index' => is_null($maxIndex) ? 0 : $maxIndex + 1,
        ]);
        $issue->load(['assignee', 'reporter']);

        try {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => $request->user()->id,
                'action' => 'issue.created',
                'details' => "Reported defect: " . ($issue->title ?: "Issue #{$issue->id}"),
            ]);
        } catch (\Throwable $e) {}

        return response()->json([
            'message' => 'Issue created successfully',
            'data' => new IssueResource($issue)
        ], 201);
    }

    public function updateStatus(UpdateIssueStatusRequest $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $targetStatus = $request->input('status');
        $targetIndex = $request->input('order_index');

        $user = $request->user();
        $this->authorizeStatusTransition($request, $issue, $targetStatus);

        DB::transaction(function () use ($issue, $targetStatus, $targetIndex) {
            // Reorder adjacent items
            Issue::where('project_id', $issue->project_id)
                ->where('status', $targetStatus)
                ->where('order_index', '>=', $targetIndex)
                ->increment('order_index');

            $issue->update([
                'status' => $targetStatus,
                'order_index' => $targetIndex,
            ]);
        });

        try {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => $user?->id,
                'action' => 'status.updated',
                'details' => "Moved " . ($issue->title ?: "issue #{$issue->id}") . " to {$targetStatus}",
            ]);
        } catch (\Throwable $e) {}

        $this->broadcastIssueUpdate($issue);

        return response()->json([
            'message' => 'Issue status updated',
            'data' => new IssueResource($issue)
        ]);
    }

    public function update(Request $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $validated = $request->validate([
            'status' => ['sometimes', new Enum(IssueStatus::class)],
            'priority' => ['sometimes', 'in:LOW,MEDIUM,HIGH,CRITICAL'],
            'assignee_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'story_points' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string'],
        ]);
        abort_if($validated === [], 422, 'Provide at least one issue field to update.');

        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;

        if (array_key_exists('assignee_id', $validated)) {
            abort_unless($role === 'QA_TESTER', 403, 'Only testers can assign issues.');

            if ($validated['assignee_id'] !== null) {
                $isAssignedDeveloper = $issue->project->members()
                    ->where('users.id', $validated['assignee_id'])
                    ->where('users.role', 'DEVELOPER')
                    ->exists();
                abort_unless($isAssignedDeveloper, 422, 'Choose a developer assigned to this project.');
            }
        }

        if (isset($validated['status']) && $validated['status'] !== $issue->status->value) {
            $this->authorizeStatusTransition($request, $issue, $validated['status']);

            $maxIndex = Issue::where('project_id', $issue->project_id)
                ->where('status', $validated['status'])->max('order_index');
            $validated['order_index'] = is_null($maxIndex) ? 0 : $maxIndex + 1;

            try {
                ActivityLog::create([
                    'issue_id' => $issue->id,
                    'user_id' => $user?->id,
                    'action' => 'status.updated',
                    'details' => "Updated status of " . ($issue->title ?: "issue #{$issue->id}") . " to {$validated['status']}",
                ]);
            } catch (\Throwable $e) {}
        }

        $issue->update($validated);
        $issue->load(['assignee', 'reporter']);
        $this->broadcastIssueUpdate($issue);
        return response()->json(['data' => new IssueResource($issue)]);
    }

    private function broadcastIssueUpdate(Issue $issue): void
    {
        try {
            broadcast(new IssueMovedEvent($issue))->toOthers();
        } catch (Throwable $exception) {
            Log::warning('Issue was saved, but the realtime update could not be broadcast.', [
                'issue_id' => $issue->id,
                'error' => $exception->getMessage(),
            ]);
        }
    }

    public function checkDuplicate(Request $request): JsonResponse
    {
        $title = $request->query('title');
        $projectId = $request->query('project_id');

        if ($projectId) {
            $this->authorizeProjectId($request, (int) $projectId);
        }

        if (!$title || strlen($title) < 4) {
            return response()->json(['duplicates' => []]);
        }

        // Semantic / Substring keyword check
        $duplicates = Issue::where('project_id', $projectId)
            ->where('title', 'LIKE', '%' . trim($title) . '%')
            ->select('id', 'title', 'status', 'priority')
            ->limit(3)
            ->get();

        return response()->json(['duplicates' => $duplicates]);
    }

    public function destroy(Request $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $user = $request->user();
        $role = $user?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;

        $isReporter = (int) $issue->reporter_id === (int) $user?->id;
        $isPrivileged = in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true);

        abort_unless($isReporter || $isPrivileged, 403, 'You do not have permission to delete this issue.');

        DB::transaction(function () use ($issue) {
            // Delete local attachment files from disk
            foreach ($issue->attachments as $attachment) {
                $path = parse_url($attachment->path, PHP_URL_PATH) ?: '';
                $publicPath = parse_url(config('filesystems.disks.public.url'), PHP_URL_PATH) ?: '/storage';
                $prefix = rtrim($publicPath, '/') . '/';
                if (str_starts_with($path, $prefix)) {
                    $relativePath = substr($path, strlen($prefix));
                    if (str_starts_with($relativePath, 'issue-attachments/') && !str_contains($relativePath, '..')) {
                        Storage::disk('public')->delete($relativePath);
                    }
                }
            }

            $issue->delete();
        });

        return response()->json(['message' => 'Issue deleted successfully.']);
    }

    private function authorizeIssueProject(Request $request, Issue $issue): void
    {
        $this->authorizeProjectId($request, (int) $issue->project_id);
    }

    private function authorizeProjectId(Request $request, int $projectId): void
    {
        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;
        if (in_array($role, ['DEVELOPER', 'QA_TESTER'], true)) {
            abort_unless(
                $user->projects()->where('projects.id', $projectId)->exists(),
                403,
                'You can only access issues in projects assigned to you.'
            );
        }
    }

    private function authorizeStatusTransition(Request $request, Issue $issue, string $targetStatus): void
    {
        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : ($user?->role ?? 'DEVELOPER');

        abort_if($role === 'PROJECT_MANAGER', 403, 'Project Managers cannot modify issue status.');

        if ($role === 'DEVELOPER') {
            abort_if($targetStatus === 'RESOLVED', 403, 'Developers cannot resolve issues. Please move to IN REVIEW for QA verification.');
        }

        if ($role === 'QA_TESTER') {
            $currentStatus = $issue->status instanceof \BackedEnum ? $issue->status->value : $issue->status;
            abort_unless(
                $currentStatus === 'IN_REVIEW' && $targetStatus === 'RESOLVED',
                403,
                'QA Testers can only move issues from IN_REVIEW to RESOLVED.'
            );
        }
    }
}
