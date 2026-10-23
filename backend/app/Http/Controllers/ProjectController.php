<?php

namespace App\Http\Controllers;

use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class ProjectController extends Controller
{
    // সব প্রজেক্টের তালিকা দেখা
    public function index(): JsonResponse
    {
        $projects = Project::latest()->get();
        return response()->json(['data' => $projects]);
    }

    // ধাপ ২: নতুন প্রজেক্ট তৈরি করা (Jira স্টাইল)
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'key' => ['required', 'string', 'max:10', 'alpha_num', 'unique:projects,key'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $project = Project::create([
            'name' => $validated['name'],
            'key' => strtoupper($validated['key']),
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json([
            'message' => 'Project created successfully.',
            'data' => $project,
        ], 201);
    }

    // ধাপ ৩: প্রজেক্টে ডেভেলপার তৈরি ও অ্যাসাইন করা
    public function assignMembers(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'new_members' => ['nullable', 'array'],
            'new_members.*.name' => ['required', 'string', 'max:255'],
            'new_members.*.email' => ['required', 'email', 'max:255'],
            'new_members.*.role' => ['required', 'in:DEVELOPER,QA_TESTER,PROJECT_MANAGER'],
            'new_members.*.password' => ['nullable', 'string', 'min:6'],
            'existing_user_ids' => ['nullable', 'array'],
            'existing_user_ids.*' => ['integer', 'exists:users,id'],
        ]);

        $assignedUsers = [];

        DB::transaction(function () use ($validated, $project, $request, &$assignedUsers) {
            // ১. নতুন ডেভেলপার থাকলে তাদের অ্যাকাউন্ট তৈরি বা আপডেট করা
            foreach ($validated['new_members'] ?? [] as $memberData) {
                $user = User::firstOrCreate(
                    ['email' => $memberData['email']],
                    [
                        'name' => $memberData['name'],
                        'password' => Hash::make($memberData['password'] ?? 'password123'),
                        'role' => $memberData['role'],
                    ]
                );
                $assignedUsers[$user->id] = $user;
            }

            // ২. আগে থেকে থাকা ডেভেলপার সিলেক্ট করলে তাদের যুক্ত করা
            if (!empty($validated['existing_user_ids'])) {
                $existingUsers = User::whereIn('id', $validated['existing_user_ids'])->get();
                foreach ($existingUsers as $existingUser) {
                    $assignedUsers[$existingUser->id] = $existingUser;
                }
            }

            // ৩. প্রত্যেক অ্যাসাইন করা ডেভেলপারের জন্য বোর্ডে একটি করে Starter Task তৈরি করা
            $orderIndex = Issue::where('project_id', $project->id)->max('order_index') ?? -1;

            foreach ($assignedUsers as $developer) {
                $orderIndex++;
                Issue::create([
                    'project_id' => $project->id,
                    'reporter_id' => $request->user()->id,
                    'assignee_id' => $developer->id,
                    'title' => "Onboarding setup for {$developer->name}",
                    'description' => "Welcome to project {$project->name} ({$project->key}). Complete initial environment setup.",
                    'status' => 'OPEN',
                    'priority' => 'MEDIUM',
                    'story_points' => 2,
                    'order_index' => $orderIndex,
                ]);
            }
        });

        return response()->json([
            'message' => 'Developers assigned to project successfully.',
            'project' => $project,
            'assigned_members' => array_values($assignedUsers),
        ]);
    }

    public function destroy(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();
        $role = $user?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;

        abort_unless(in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true), 403, 'Only Admins and Project Managers can delete projects.');

        $project->delete();

        return response()->json(['message' => 'Project deleted successfully.']);
    }
}