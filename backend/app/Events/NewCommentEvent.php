<?php

namespace App\Events;

use App\Models\Comment;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewCommentEvent implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Comment $comment) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('issue.' . $this->comment->issue_id)];
    }

    public function broadcastAs(): string { return 'comment.created'; }

    public function broadcastWith(): array
    {
        return ['comment' => $this->comment->loadMissing('user:id,name,role')->toArray()];
    }
}
