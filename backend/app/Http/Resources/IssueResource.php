<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IssueResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'priority' => $this->priority,
            'story_points' => $this->story_points,
            'initial_story_points' => $this->initial_story_points ?? $this->story_points,
            'dev_story_points' => $this->dev_story_points,
            'order_index' => $this->order_index,
            'project_id' => $this->project_id,
            'assignee_id' => $this->assignee_id,
            'reporter_id' => $this->reporter_id,
            'assignee' => $this->assignee ? [
                'id' => $this->assignee->id,
                'name' => $this->assignee->name,
                'email' => $this->assignee->email,
                'avatar_url' => $this->assignee->avatar_url,
            ] : null,
            'reporter' => $this->reporter ? [
                'id' => $this->reporter->id,
                'name' => $this->reporter->name,
                'role' => $this->reporter->role,
                'avatar_url' => $this->reporter->avatar_url,
            ] : null,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
