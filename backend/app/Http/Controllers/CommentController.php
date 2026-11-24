<?php

namespace App\Http\Controllers;

use App\Events\NewCommentEvent;
use App\Http\Requests\StoreCommentRequest;
use App\Models\ActivityLog;
use App\Models\Comment;
use App\Models\Issue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class CommentController extends Controller
{
    public function index(Request $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $comments = \Illuminate\Support\Facades\Cache::remember(
            "issue_comments_{$issue->id}",
            60,
            fn() => $issue->comments()->with('user:id,name,role,avatar_url')->oldest()->get()
        );
        return response()->json(['data' => $comments]);
    }

    public function store(StoreCommentRequest $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        [$comment] = DB::transaction(function () use ($request, $issue) {
            $comment = $issue->comments()->create([
                'user_id' => $request->user()->id,
                'body' => $request->validated('body'),
            ]);
            ActivityLog::create([
                'issue_id' => $issue->id,
                'user_id' => $request->user()->id,
                'action' => 'comment.created',
                'details' => 'Added a comment to ' . ($issue->title ?: "issue #{$issue->id}"),
            ]);
            return [$comment->load('user:id,name,role,avatar_url')];
        });

        try {
            broadcast(new NewCommentEvent($comment))->toOthers();
        } catch (Throwable $exception) {
            Log::warning('Comment was saved, but the realtime update could not be broadcast.', [
                'comment_id' => $comment->id,
                'error' => $exception->getMessage(),
            ]);
        }
        \Illuminate\Support\Facades\Cache::forget("issue_comments_{$issue->id}");
        return response()->json(['data' => $comment], 201);
    }

    public function destroy(Request $request, Issue $issue, Comment $comment): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        abort_unless($comment->issue_id === $issue->id, 404, 'Comment not found on this issue.');

        $user = $request->user();
        $role = $user?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;

        $isAuthor = (int) $comment->user_id === (int) $user?->id;
        $isPrivileged = in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true);

        abort_unless($isAuthor || $isPrivileged, 403, 'You do not have permission to delete this comment.');

        $comment->delete();
        \Illuminate\Support\Facades\Cache::forget("issue_comments_{$issue->id}");

        return response()->json(['message' => 'Comment deleted successfully.']);
    }

    private function authorizeIssueProject(Request $request, Issue $issue): void
    {
        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : $user?->role;
        if ($role === 'DEVELOPER') {
            abort_unless(
                $user->projects()->where('projects.id', $issue->project_id)->exists(),
                403,
                'You can only access issues in projects assigned to you.'
            );
        }
    }
}
