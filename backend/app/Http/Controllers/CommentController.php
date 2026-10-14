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

class CommentController extends Controller
{
    public function index(Request $request, Issue $issue): JsonResponse
    {
        return response()->json(['data' => $issue->comments()->with('user:id,name,role')->oldest()->get()]);
    }

    public function store(StoreCommentRequest $request, Issue $issue): JsonResponse
    {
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
            return [$comment->load('user:id,name,role')];
        });

        broadcast(new NewCommentEvent($comment))->toOthers();
        return response()->json(['data' => $comment], 201);
    }
}
