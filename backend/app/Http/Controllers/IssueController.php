<?php

namespace App\Http\Controllers;

use App\Events\IssueMovedEvent;
use App\Enums\IssueStatus;
use App\Http\Requests\StoreIssueRequest;
use App\Http\Requests\UpdateIssueStatusRequest;
use App\Http\Resources\IssueResource;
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

        $issues = Issue::with(['assignee', 'reporter'])
            ->when($projectId, fn($q) => $q->where('project_id', $projectId))
            ->orderBy('order_index', 'asc')
            ->get();

        return response()->json([
            'data' => IssueResource::collection($issues)
        ]);
    }

    public function store(StoreIssueRequest $request): JsonResponse
    {
        $validated = $request->validated();
        
        $maxIndex = Issue::where('project_id', $validated['project_id'])
            ->where('status', $validated['status'] ?? 'OPEN')
            ->max('order_index');

        $issue = Issue::create([
            ...$validated,
            'reporter_id' => $request->user()->id,
            'order_index' => is_null($maxIndex) ? 0 : $maxIndex + 1,
        ]);

        return response()->json([
            'message' => 'Issue created successfully',
            'data' => new IssueResource($issue)
        ], 201);
    }

    public function updateStatus(UpdateIssueStatusRequest $request, Issue $issue): JsonResponse
    {
        $targetStatus = $request->input('status');
        $targetIndex = $request->input('order_index');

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

        $this->broadcastIssueUpdate($issue);

        return response()->json([
            'message' => 'Issue status updated',
            'data' => new IssueResource($issue)
        ]);
    }

    public function update(Request $request, Issue $issue): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['sometimes', new Enum(IssueStatus::class)],
            'priority' => ['sometimes', 'in:LOW,MEDIUM,HIGH,CRITICAL'],
            'assignee_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'story_points' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string'],
        ]);
        abort_if($validated === [], 422, 'Provide at least one issue field to update.');
        if (isset($validated['status']) && $validated['status'] !== $issue->status->value) {
            $maxIndex = Issue::where('project_id', $issue->project_id)
                ->where('status', $validated['status'])->max('order_index');
            $validated['order_index'] = is_null($maxIndex) ? 0 : $maxIndex + 1;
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
}
