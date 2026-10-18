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
        // ১. প্রজেক্ট ম্যানেজার অ্যাকাউন্ট
        $manager = User::firstOrCreate(
            ['email' => 'manager@sbts.local'],
            [
                'name' => 'Muarif (Manager)',
                'password' => Hash::make('password123'),
                'role' => 'PROJECT_MANAGER',
            ]
        );

        // পুরনো admin অ্যাকাউন্ট
        User::firstOrCreate(
            ['email' => 'admin@sbts.local'],
            [
                'name' => 'Workspace Admin',
                'password' => Hash::make('password123'),
                'role' => 'ADMIN',
            ]
        );

        // ২. সফটওয়্যার ডেভেলপার অ্যাকাউন্ট
        $developer = User::firstOrCreate(
            ['email' => 'developer@sbts.local'],
            [
                'name' => 'Wasi (Developer)',
                'password' => Hash::make('password123'),
                'role' => 'DEVELOPER',
            ]
        );

        // ৩. কিউএ টেস্টার অ্যাকাউন্ট
        $tester = User::firstOrCreate(
            ['email' => 'tester@sbts.local'],
            [
                'name' => 'Hasib (QA Tester)',
                'password' => Hash::make('password123'),
                'role' => 'QA_TESTER',
            ]
        );

        // ৪. ডিফল্ট প্রজেক্ট
        $project = Project::firstOrCreate(
            ['key' => 'SBTS'],
            [
                'name' => 'Smart Bug Tracking System',
                'description' => 'Main bug tracking workspace',
            ]
        );

        // ৫. স্যাম্পল বাগ তৈরি
        Issue::firstOrCreate(
            ['title' => 'Login session expires unexpectedly', 'project_id' => $project->id],
            [
                'reporter_id' => $tester->id,
                'assignee_id' => $developer->id,
                'status' => 'OPEN',
                'priority' => 'CRITICAL',
                'story_points' => 3,
                'order_index' => 0,
            ]
        );

        Issue::firstOrCreate(
            ['title' => 'Profile picture upload fails on mobile', 'project_id' => $project->id],
            [
                'reporter_id' => $tester->id,
                'assignee_id' => $developer->id,
                'status' => 'IN_PROGRESS',
                'priority' => 'HIGH',
                'story_points' => 2,
                'order_index' => 0,
            ]
        );

        Issue::firstOrCreate(
            ['title' => 'Password reset email template formatting', 'project_id' => $project->id],
            [
                'reporter_id' => $tester->id,
                'assignee_id' => $developer->id,
                'status' => 'RESOLVED',
                'priority' => 'MEDIUM',
                'story_points' => 1,
                'order_index' => 0,
            ]
        );
    }
}