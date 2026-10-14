<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attachment extends Model
{
    protected $fillable = ['issue_id', 'user_id', 'name', 'path', 'mime_type', 'size'];

    public function issue(): BelongsTo { return $this->belongsTo(Issue::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
