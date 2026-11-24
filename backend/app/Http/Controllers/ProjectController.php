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
    public function index(Request $request): JsonResponse
    {
        $role = $this->role($request);
        $userId = $request->user()?->id ?? 0;
        $cacheKey = "projects_index_{$userId}_{$role}";

        $projects = \Illuminate\Support\Facades\Cache::remember($cacheKey, 15, function () use ($request) {
            $query = Project::withCount(['issues', 'members'])->latest();
            if (in_array($this->role($request), ['PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'], true)) {
                $query->whereHas('members', fn ($members) => $members->where('users.id', $request->user()->id));
            }
            return $query->get();
        });

        return response()->json(['data' => $projects]);
    }

    // নির্দিষ্ট প্রজেক্ট ও তার মেম্বার দেখা
    public function show(Request $request, Project $project): JsonResponse
    {
        $this->authorizeProjectAccess($request, $project);
        $project->load(['members:id,name,email,role']);
        $project->loadCount(['issues', 'members']);
        return response()->json(['data' => $project]);
    }

    public function connectedTeam(Request $request, Project $project): JsonResponse
    {
        $this->authorizeProjectAccess($request, $project);
        $cacheKey = "project_connected_team_{$project->id}";
        $members = \Illuminate\Support\Facades\Cache::remember($cacheKey, 15, function () use ($project) {
            $onlineCutoff = now()->subMinutes(3);
            return $project->members()
                ->select('users.id', 'users.name', 'users.role', 'users.avatar_url', 'users.last_seen_at')
                ->whereIn('users.role', ['PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'])
                ->orderBy('users.role')
                ->orderBy('users.name')
                ->get()
                ->map(fn ($member) => [
                    'id' => $member->id,
                    'name' => $member->name,
                    'role' => $member->role instanceof \BackedEnum ? $member->role->value : $member->role,
                    'avatar_url' => $member->avatar_url,
                    'last_seen_at' => $member->last_seen_at?->toIso8601String(),
                    'is_online' => $member->last_seen_at?->greaterThanOrEqualTo($onlineCutoff) ?? false,
                ]);
        });

        return response()->json(['data' => $members]);
    }

    // প্রজেক্টের মেম্বার ও উপলব্ধ ডেভেলপারদের তালিকা
    public function getMembers(Request $request, Project $project): JsonResponse
    {
        $this->authorizeProjectAccess($request, $project);
        $cacheKey = "project_members_{$project->id}";
        $data = \Illuminate\Support\Facades\Cache::remember($cacheKey, 30, function () use ($project) {
            $members = $project->members()->select('users.id', 'users.name', 'users.email', 'users.role', 'users.avatar_url')->get();
            $memberIds = $members->pluck('id')->toArray();

            $allUsers = User::select('id', 'name', 'email', 'role', 'users.avatar_url')->orderBy('name')->get();
            $availableUsers = $allUsers->map(function ($u) use ($memberIds) {
                $roleVal = $u->role instanceof \BackedEnum ? $u->role->value : $u->role;
                return [
                    'id' => $u->id,
                    'name' => $u->name,
                    'email' => $u->email,
                    'role' => $roleVal,
                    'avatar_url' => $u->avatar_url,
                    'is_assigned' => in_array($u->id, $memberIds, true),
                ];
            });

            return [
                'project' => [
                    'id' => $project->id,
                    'name' => $project->name,
                    'key' => $project->key,
                    'description' => $project->description,
                ],
                'members' => $members,
                'available_users' => $availableUsers,
            ];
        });

        return response()->json([
            'project' => $data['project'],
            'members' => $data['members'],
            'available_users' => $data['available_users'],
            // Fallback for frontend compatibility
            'data' => [
                'members' => $data['members'],
                'available_users' => $data['available_users'],
            ],
        ]);
    }

    // ধাপ ২: নতুন প্রজেক্ট তৈরি করা (Jira স্টাইল)
    public function store(Request $request): JsonResponse
    {
        $this->authorizeTeamManagement($request);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'key' => ['required', 'string', 'max:10', 'regex:/^[A-Za-z0-9_-]+$/', 'unique:projects,key'],
            'description' => ['nullable', 'string', 'max:1000'],
            'repository_url' => ['nullable', 'string', 'max:500'],
        ]);

        $project = Project::create([
            'name' => $validated['name'],
            'key' => strtoupper($validated['key']),
            'description' => $validated['description'] ?? null,
            'repository_url' => $validated['repository_url'] ?? null,
        ]);

        // Automatically assign creator (Admin/Manager) as member
        if ($request->user()) {
            $userRole = $request->user()->role instanceof \BackedEnum ? $request->user()->role->value : $request->user()->role;
            $project->members()->attach($request->user()->id, ['role_in_project' => $userRole]);
        }

        \Illuminate\Support\Facades\Cache::flush();

        return response()->json([
            'message' => 'Project created successfully.',
            'data' => $project->load('members'),
        ], 201);
    }

    // প্রজেক্টের তথ্য বা GitHub লিংক আপডেট করা
    public function update(Request $request, Project $project): JsonResponse
    {
        $this->authorizeTeamManagement($request);
        $this->authorizeProjectAccess($request, $project);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'repository_url' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $project->update($validated);
        \Illuminate\Support\Facades\Cache::flush();

        return response()->json([
            'message' => 'Project updated successfully.',
            'data' => $project->fresh(['members']),
        ]);
    }

    // ধাপ ৩: প্রজেক্টে ডেভেলপার তৈরি ও অ্যাসাইন করা (১ ক্লিকেই অ্যাসাইন)
    public function assignMembers(Request $request, Project $project): JsonResponse
    {
        $this->authorizeTeamManagement($request);

        $validated = $request->validate([
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'existing_user_ids' => ['nullable', 'array'],
            'existing_user_ids.*' => ['integer', 'exists:users,id'],
            'new_members' => ['nullable', 'array'],
            'new_members.*.name' => ['required', 'string', 'max:255'],
            'new_members.*.email' => ['required', 'email', 'max:255'],
            'new_members.*.role' => ['required', 'in:DEVELOPER,QA_TESTER,PROJECT_MANAGER'],
            'new_members.*.password' => ['nullable', 'string', 'min:6'],
        ]);

        $assignedUsers = [];

        DB::transaction(function () use ($validated, $project, $request, &$assignedUsers) {
            // ১. একক ডেভেলপার সিলেক্ট করলে বা ক্লিক করলে (Click to Add)
            $userIds = [];
            if (!empty($validated['user_id'])) {
                $userIds[] = (int) $validated['user_id'];
            }
            if (!empty($validated['existing_user_ids'])) {
                $userIds = array_merge($userIds, $validated['existing_user_ids']);
            }

            if (!empty($userIds)) {
                $existingUsers = User::whereIn('id', array_unique($userIds))->get();
                foreach ($existingUsers as $existingUser) {
                    $assignedUsers[$existingUser->id] = $existingUser;
                }
            }

            // ২. নতুন মেম্বার তৈরি করলে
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

            // ৩. project_user পিভট টেবিলে অ্যাসাইন করা
            $syncData = [];
            foreach ($assignedUsers as $user) {
                $roleVal = $user->role instanceof \BackedEnum ? $user->role->value : $user->role;
                $syncData[$user->id] = ['role_in_project' => $roleVal ?? 'DEVELOPER'];
            }
            if (!empty($syncData)) {
                $project->members()->syncWithoutDetaching($syncData);
            }

            // ৪. অপশনাল: অনবোর্ডিং স্টার্টার টাস্ক তৈরি করা
            if ($request->boolean('create_starter_tasks', false)) {
                $orderIndex = Issue::where('project_id', $project->id)->max('order_index') ?? -1;
                $reporterId = $request->user()?->id ?? $project->members()->first()?->id;

                foreach ($assignedUsers as $member) {
                    $memberRole = $member->role instanceof \BackedEnum ? $member->role->value : $member->role;
                    if ($memberRole === 'PROJECT_MANAGER' || $memberRole === 'ADMIN') {
                        continue;
                    }

                    $orderIndex++;
                    $taskTitle = $memberRole === 'QA_TESTER'
                        ? "QA test suite & verification setup for {$member->name}"
                        : "Initial codebase & environment setup for {$member->name}";

                    Issue::create([
                        'project_id' => $project->id,
                        'reporter_id' => $reporterId ?? $member->id,
                        'assignee_id' => $member->id,
                        'title' => $taskTitle,
                        'description' => "Welcome to project {$project->name} ({$project->key}). Complete environment setup and verify access to modules.",
                        'status' => 'OPEN',
                        'priority' => 'MEDIUM',
                        'story_points' => 2,
                        'order_index' => $orderIndex,
                    ]);
                }
            }
        });

        \Illuminate\Support\Facades\Cache::flush();

        return response()->json([
            'message' => 'Developers assigned to project successfully.',
            'project' => $project->fresh(['members']),
            'assigned_members' => $project->members()->select('users.id', 'users.name', 'users.email', 'users.role')->get(),
        ]);
    }

    // প্রজেক্ট থেকে ডেভেলপার বাদ দেওয়া
    public function removeMember(Request $request, Project $project, User $user): JsonResponse
    {
        $this->authorizeTeamManagement($request);

        $project->members()->detach($user->id);
        \Illuminate\Support\Facades\Cache::flush();

        return response()->json([
            'message' => "{$user->name} has been removed from {$project->name}.",
            'project' => $project->fresh(['members']),
            'assigned_members' => $project->members()->select('users.id', 'users.name', 'users.email', 'users.role')->get(),
        ]);
    }

    public function destroy(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();
        $role = $user?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;

        abort_unless(in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true), 403, 'Only Admins and Project Managers can delete projects.');

        $project->delete();
        \Illuminate\Support\Facades\Cache::flush();

        return response()->json(['message' => 'Project deleted successfully.']);
    }

    private function authorizeTeamManagement(Request $request): void
    {
        $role = $this->role($request);

        abort_unless(
            in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true),
            403,
            'Only Admins and Project Managers can manage project members.'
        );
    }

    private function authorizeProjectAccess(Request $request, Project $project): void
    {
        if (in_array($this->role($request), ['PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'], true)) {
            abort_unless(
                $project->members()->where('users.id', $request->user()->id)->exists(),
                403,
                'You can only access projects assigned to you.'
            );
        }
    }

    private function role(Request $request): ?string
    {
        $role = $request->user()?->role;
        return $role instanceof \BackedEnum ? $role->value : $role;
    }
}
