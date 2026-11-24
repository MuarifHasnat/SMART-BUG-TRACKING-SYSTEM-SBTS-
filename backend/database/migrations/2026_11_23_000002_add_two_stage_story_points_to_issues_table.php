<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('issues', function (Blueprint $table) {
            $table->integer('initial_story_points')->nullable()->after('story_points');
            $table->integer('dev_story_points')->nullable()->after('initial_story_points');
        });

        // Populate existing issues: initial_story_points = story_points
        DB::statement('UPDATE issues SET initial_story_points = COALESCE(story_points, 1) WHERE initial_story_points IS NULL');
    }

    public function down(): void
    {
        Schema::table('issues', function (Blueprint $table) {
            $table->dropColumn(['initial_story_points', 'dev_story_points']);
        });
    }
};

