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

        $assignedProjectIds = null;
        if (in_array($role, ['PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'], true)) {
            $assignedProjectIds = $user->projects()->pluck('projects.id');
            abort_if($projectId && !$assignedProjectIds->contains((int) $projectId), 403, 'You can only view issues in projects assigned to you.');
        }

        $cacheKey = "issues_index_{$projectId}_" . ($user?->id ?? 0);
        $issues = \Illuminate\Support\Facades\Cache::remember($cacheKey, 15, function () use ($projectId, $role, $assignedProjectIds) {
            return Issue::select([
                'id',
                'project_id',
                'reporter_id',
                'assignee_id',
                'title',
                'description',
                'status',
                'priority',
                'story_points',
                'initial_story_points',
                'dev_story_points',
                'order_index',
                'created_at',
                'updated_at',
            ])
                ->with(['assignee:id,name,role,email,avatar_url', 'reporter:id,name,role,avatar_url'])
                ->when($projectId, fn($q) => $q->where('project_id', $projectId))
                ->when(in_array($role, ['PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'], true) && !$projectId, fn($q) => $q->whereIn('project_id', $assignedProjectIds))
                ->orderBy('order_index', 'asc')
                ->get();
        });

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

        $maxIndex = Issue::where('project_id', $validated['project_id'])
            ->where('status', $validated['status'] ?? 'OPEN')
            ->max('order_index');

        $initialPoints = $validated['initial_story_points'] ?? ($validated['story_points'] ?? 1);
        $devPoints = $validated['dev_story_points'] ?? null;
        $finalPoints = $devPoints ?? $initialPoints;

        $issue = Issue::create([
            ...$validated,
            'initial_story_points' => $initialPoints,
            'dev_story_points' => $devPoints,
            'story_points' => $finalPoints,
            'reporter_id' => $request->user()->id,
            'order_index' => is_null($maxIndex) ? 0 : $maxIndex + 1,
        ]);
        $issue->load(['assignee', 'reporter']);

        if ($request->hasFile('file')) {
            try {
                $uploadedFile = $request->file('file');
                $storage = app(\App\Services\CloudinaryService::class);
                $stored = $storage->upload($uploadedFile);
                \App\Models\Attachment::create([
                    'issue_id' => $issue->id,
                    'user_id' => $request->user()->id,
                    'name' => $uploadedFile->getClientOriginalName(),
                    'path' => $stored['path'],
                    'mime_type' => $uploadedFile->getMimeType(),
                    'size' => $uploadedFile->getSize(),
                ]);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Failed to attach file on issue create: ' . $e->getMessage());
            }
        }

        try {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => $request->user()->id,
                'action' => 'issue.created',
                'details' => "Reported defect: " . ($issue->title ?: "Issue #{$issue->id}"),
            ]);
        } catch (\Throwable $e) {}

        \Illuminate\Support\Facades\Cache::flush();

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

        $fromStatus = $issue->status instanceof \BackedEnum ? $issue->status->value : (string) $issue->status;
        $allocatedPoints = (int) ($issue->dev_story_points ?? ($issue->initial_story_points ?? ($issue->story_points ?? 1)));

        // 1. Automatic Story Points Burn / Reduction Rules:
        // OPEN / IN_PROGRESS: Full allocated technical points
        // IN_REVIEW: Reduced to 50% (half burned upon completion of code & PR submission)
        // RESOLVED / CLOSED: Automatically reduced down to 0 SP (Scope fully delivered & verified)
        $newStoryPoints = (int) ($issue->story_points ?? $allocatedPoints);
        if (in_array($targetStatus, ['RESOLVED', 'CLOSED'], true)) {
            $newStoryPoints = 0;
        } elseif ($targetStatus === 'IN_REVIEW') {
            $newStoryPoints = max(1, (int) round($allocatedPoints * 0.5));
        } elseif (in_array($targetStatus, ['OPEN', 'IN_PROGRESS'], true)) {
            $newStoryPoints = $allocatedPoints;
        }

        DB::transaction(function () use ($issue, $targetStatus, $targetIndex, $newStoryPoints) {
            // Reorder adjacent items
            Issue::where('project_id', $issue->project_id)
                ->where('status', $targetStatus)
                ->where('order_index', '>=', $targetIndex)
                ->increment('order_index');

            $issue->update([
                'status' => $targetStatus,
                'order_index' => $targetIndex,
                'story_points' => $newStoryPoints,
            ]);
        });

        // 2. Automated Manager Escalation when Story Points reach 0:
        if ($newStoryPoints === 0 && (int) ($issue->getOriginal('story_points') ?? $allocatedPoints) > 0) {
            try {
                // Post automated system comment notifying Manager for review/sign-off
                Comment::create([
                    'issue_id' => $issue->id,
                    'user_id' => $user?->id,
                    'body' => "🤖 **Automated Sprint Burn Rule**: Story points have been automatically reduced to **0 SP** ({$fromStatus} ➔ {$targetStatus}). Escalated to **Project Manager** for final sprint sign-off and closure approval.",
                ]);
            } catch (\Throwable $e) {}
        }

        try {
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => $user?->id,
                'action' => 'status.updated',
                'details' => "Moved " . ($issue->title ?: "issue #{$issue->id}") . " to {$targetStatus} (Points: {$newStoryPoints} SP)",
            ]);
        } catch (\Throwable $e) {}

        $this->broadcastIssueUpdate($issue);
        \Illuminate\Support\Facades\Cache::flush();

        return response()->json([
            'message' => 'Issue status updated',
            'data' => new IssueResource($issue)
        ]);
    }

    public function update(Request $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $user = $request->user();
        $userRole = $user?->role instanceof \BackedEnum ? $user->role->value : ($user?->role ?? 'DEVELOPER');

        // Only assigned DEVELOPER or QA_TESTER (or ADMIN) can update general issue fields
        // EXCEPTION: Project Manager CAN update status or act when Story Points reach 0 SP
        $isZeroPointEscalation = (int) ($issue->story_points ?? 1) === 0;
        if ($userRole === 'PROJECT_MANAGER' && !$isZeroPointEscalation && !$request->has('status')) {
            abort(403, 'Permission denied: Only assigned Developers and QA Testers can modify sprint planning & issue details.');
        }

        // Story points revision rule: ONLY the developer assigned to this issue can revise dev_story_points, and ONLY ONCE
        if ($request->has('dev_story_points')) {
            abort_unless(
                $userRole === 'DEVELOPER' && (int) $issue->assignee_id === (int) $user?->id,
                403,
                'Permission denied: Only the assigned developer can revise story points for this issue.'
            );
            if (!is_null($issue->dev_story_points) && (int) $request->input('dev_story_points') !== (int) $issue->dev_story_points) {
                abort(403, 'Story points have already been finalized and locked for this defect. They cannot be changed repeatedly.');
            }
        }

        $validated = $request->validate([
            'status' => ['sometimes', new Enum(IssueStatus::class)],
            'priority' => ['sometimes', 'in:LOW,MEDIUM,HIGH,CRITICAL'],
            'assignee_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'story_points' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100'],
            'initial_story_points' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100'],
            'dev_story_points' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string'],
        ]);
        abort_if($validated === [], 422, 'Provide at least one issue field to update.');

        if (isset($validated['status']) && $validated['status'] !== $issue->status->value) {
            $this->authorizeStatusTransition($request, $issue, $validated['status']);

            $maxIndex = Issue::where('project_id', $issue->project_id)
                ->where('status', $validated['status'])->max('order_index');
            $validated['order_index'] = is_null($maxIndex) ? 0 : $maxIndex + 1;

            // Auto-reduce or restore story points when status changes
            $allocated = (int) ($issue->dev_story_points ?? ($issue->initial_story_points ?? ($issue->story_points ?? 1)));
            if (in_array($validated['status'], ['RESOLVED', 'CLOSED'], true)) {
                $validated['story_points'] = 0;
            } elseif ($validated['status'] === 'IN_REVIEW') {
                $validated['story_points'] = max(1, (int) round($allocated * 0.5));
            } elseif (in_array($validated['status'], ['OPEN', 'IN_PROGRESS'], true)) {
                $validated['story_points'] = $allocated;
            }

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
        \Illuminate\Support\Facades\Cache::flush();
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

        \Illuminate\Support\Facades\Cache::flush();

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
        if (in_array($role, ['PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'], true)) {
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

        // Project Manager and Admin have full management control over issue status transitions
        if (in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true)) {
            return;
        }

        if ($role === 'DEVELOPER') {
            abort_unless(
                (int) $issue->assignee_id === (int) $user->id,
                403,
                'You can only move issues assigned to you.'
            );
            abort_if($targetStatus === 'RESOLVED', 403, 'Developers cannot resolve issues. Please move to IN REVIEW for QA verification.');
        }

        if ($role === 'QA_TESTER') {
            abort_unless(
                $user->projects()->where('projects.id', $issue->project_id)->exists(),
                403,
                'You must be an assigned QA Tester on this project to move issues.'
            );
            $currentStatus = $issue->status instanceof \BackedEnum ? $issue->status->value : $issue->status;
            abort_unless(
                $currentStatus === 'IN_REVIEW' && $targetStatus === 'RESOLVED',
                403,
                'QA Testers can only move issues from IN_REVIEW to RESOLVED.'
            );
        }
    }
}
