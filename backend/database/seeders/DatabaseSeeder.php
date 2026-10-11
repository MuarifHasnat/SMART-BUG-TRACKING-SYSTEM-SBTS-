<?php

namespace Database\Seeders;

use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'admin@sbts.local'],
            [
                'name' => 'Muarif Hasnat',
                'password' => Hash::make('password123'),
                'role' => 'ADMIN',
            ]
        );

        $project = Project::firstOrCreate(
            ['key' => 'SBTS'],
            [
                'name' => 'Smart Bug Tracking System',
                'description' => 'Main bug tracking workspace',
            ]
        );

        Issue::firstOrCreate(
            ['title' => 'Authentication token expires unexpectedly', 'project_id' => $project->id],
            [
                'reporter_id' => $user->id,
                'assignee_id' => $user->id,
                'status' => 'OPEN',
                'priority' => 'CRITICAL',
                'story_points' => 3,
                'order_index' => 0,
            ]
        );
    }
}