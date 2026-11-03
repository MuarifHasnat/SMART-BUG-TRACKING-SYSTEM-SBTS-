<?php

namespace App\Events;

use App\Models\Issue;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class IssueMovedEvent implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Issue $issue)
    {
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('project.' . $this->issue->project_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'issue.moved';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->issue->id,
            'status' => $this->issue->status->value,
            'order_index' => $this->issue->order_index,
            'project_id' => $this->issue->project_id,
            'title' => $this->issue->title,
            'priority' => $this->issue->priority,
            'updated_at' => $this->issue->updated_at->toIso8601String(),
        ];
    }
}
