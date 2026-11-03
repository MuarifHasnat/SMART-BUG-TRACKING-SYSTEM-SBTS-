<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    /**
     * Get all users for workspace admin management
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);
        $users = User::withCount('comments')
            ->orderBy('name')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role?->value ?? $user->role,
                    'created_at' => $user->created_at?->format('Y-m-d'),
                ];
            });

        return response()->json(['data' => $users]);
    }

    /**
     * Update user role
     */
    public function updateRole(Request $request, User $user): JsonResponse
    {
        $this->authorizeAdmin($request);
        $validated = $request->validate([
            'role' => ['required', Rule::in(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER', 'QA_TESTER'])],
        ]);

        $user->update(['role' => $validated['role']]);

        return response()->json([
            'message' => "Role updated to {$validated['role']} successfully.",
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role?->value ?? $user->role,
            ],
        ]);
    }

    /**
     * Delete user
     */
    public function destroy(Request $request, User $user): JsonResponse
    {
        $this->authorizeAdmin($request);
        abort_if($user->id === 1, 403, 'Primary administrator account cannot be removed.');
        
        $user->delete();

        return response()->json(['message' => 'User removed successfully.']);
    }

    private function authorizeAdmin(Request $request): void
    {
        $role = $request->user()?->role;
        $role = $role instanceof \BackedEnum ? $role->value : $role;
        abort_unless($role === 'ADMIN', 403, 'Only Admins can manage workspace users.');
    }
}
