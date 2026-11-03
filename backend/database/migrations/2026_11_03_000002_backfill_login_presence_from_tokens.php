<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('personal_access_tokens')) {
            return;
        }

        $tokenActivity = DB::table('personal_access_tokens')
            ->select('tokenable_id')
            ->selectRaw('MAX(created_at) as last_login_at')
            ->selectRaw('MAX(COALESCE(last_used_at, created_at)) as last_seen_at')
            ->where('tokenable_type', User::class)
            ->groupBy('tokenable_id')
            ->get();

        foreach ($tokenActivity as $activity) {
            $user = DB::table('users')->where('id', $activity->tokenable_id)->first(['id', 'last_login_at', 'last_seen_at']);
            if (!$user) {
                continue;
            }

            $updates = [];
            if ($user->last_login_at === null) {
                $updates['last_login_at'] = $activity->last_login_at;
            }
            if ($user->last_seen_at === null) {
                $updates['last_seen_at'] = $activity->last_seen_at;
            }
            if ($updates !== []) {
                DB::table('users')->where('id', $user->id)->update($updates);
            }
        }
    }

    public function down(): void
    {
        // Keep historical timestamps once backfilled; this migration changes no schema.
    }
};
