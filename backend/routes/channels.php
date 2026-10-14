<?php

use App\Models\Issue;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('issue.{issueId}', function (User $user, int $issueId) {
    return Issue::whereKey($issueId)->exists();
});
