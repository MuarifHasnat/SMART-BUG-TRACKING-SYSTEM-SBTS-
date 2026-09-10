<?php

namespace App\Http\Controllers;

use App\Events\IssueMovedEvent;
use App\Http\Requests\StoreIssueRequest;
use App\Http\Requests\UpdateIssueStatusRequest;
use App\Http\Resources\IssueResource;
use App\Models\Issue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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
            'reporter_id' => $request->user()?->id ?? 1,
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

        // Trigger real-time card move event
        broadcast(new IssueMovedEvent($issue))->toOthers();

        return response()->json([
            'message' => 'Issue status updated',
            'data' => new IssueResource($issue)
        ]);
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
}