<?php

namespace App\Models;

use App\Enums\IssueStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Issue extends Model
{
    use HasFactory;

    protected $fillable = [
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
    ];

    protected $casts = [
        'status' => IssueStatus::class,
        'story_points' => 'integer',
        'initial_story_points' => 'integer',
        'dev_story_points' => 'integer',
        'order_index' => 'integer',
    ];

    protected static function booted(): void
    {
        static::saving(function (Issue $issue) {
            // If story_points is explicitly being modified (e.g. burned to 0, or restored to original by Manager)
            if ($issue->isDirty('story_points')) {
                return;
            }

            // Otherwise, initialize or sync story_points from dev revision or initial QA estimate
            if ($issue->dev_story_points !== null) {
                if (!$issue->exists || $issue->isDirty('dev_story_points')) {
                    $issue->story_points = (int) $issue->dev_story_points;
                }
            } elseif ($issue->initial_story_points !== null) {
                if (!$issue->exists || $issue->isDirty('initial_story_points')) {
                    $issue->story_points = (int) $issue->initial_story_points;
                }
            }
        });
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class);
    }
}
