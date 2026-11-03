<?php

use App\Models\Issue;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('issue.{issueId}', function (User $user, int $issueId) {
    $issue = Issue::find($issueId);
    if (!$issue) return false;
    $role = $user->role instanceof \BackedEnum ? $user->role->value : $user->role;
    return in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true)
        || $user->projects()->where('projects.id', $issue->project_id)->exists();
});

Broadcast::channel('project.{projectId}', function (User $user, int $projectId) {
    $role = $user->role instanceof \BackedEnum ? $user->role->value : $user->role;
    return in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true)
        || $user->projects()->where('projects.id', $projectId)->exists();
});
