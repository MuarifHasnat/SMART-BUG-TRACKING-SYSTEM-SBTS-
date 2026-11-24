<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // ১. টিম ম্যানেজার সাইন-আপ (Sign Up) মেথড
    public function register(Request $request): JsonResponse
    {
        // ইনপুট ভ্যালিডেশন
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
            'role' => ['nullable', 'in:PROJECT_MANAGER,DEVELOPER,QA_TESTER'],
        ]);

        // ডাটাবেজে নতুন ম্যানেজার তৈরি করা
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'] ?? UserRole::PROJECT_MANAGER->value,
            'last_login_at' => now(),
            'last_seen_at' => now(),
        ]);

        // অটোমেটিক লগইনের জন্য Sanctum টোকেন তৈরি
        $token = $user->createToken('sbts-web')->plainTextToken;

        return response()->json([
            'message' => 'Manager account created successfully.',
            'token' => $token,
            'user' => $this->userPayload($user),
        ], 201);
    }

    // ২. লগইন মেথড
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (!$user || !Hash::check($request->validated('password'), $user->password)) {
            return response()->json(['message' => 'The provided credentials are incorrect.'], 422);
        }

        // Clean up previous tokens for this user to keep token lookups instantaneous
        $user->tokens()->where('name', 'sbts-web')->delete();

        $token = $user->createToken('sbts-web')->plainTextToken;

        $user->forceFill([
            'last_login_at' => now(),
            'last_seen_at' => now(),
        ])->saveQuietly();

        return response()->json([
            'token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    // ৩. লগআউট মেথড
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Logged out successfully.']);
    }

    // ৪. বর্তমান ইউজারের তথ্য
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->userPayload($request->user())]);
    }

    public function heartbeat(Request $request): JsonResponse
    {
        $user = $request->user();
        // Throttle DB write: only write to remote DB if last_seen_at is older than 2 minutes
        if (!$user->last_seen_at || $user->last_seen_at->diffInMinutes(now()) >= 2) {
            $user->forceFill(['last_seen_at' => now()])->save();
        }

        return response()->json(['last_seen_at' => $user->last_seen_at?->toIso8601String()]);
    }

    private function userPayload(User $user): array
    {
        $role = $user->role;
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $role instanceof UserRole ? $role->value : $role,
            'avatar_url' => $user->avatar_url,
            'bio' => $user->bio,
            'phone' => $user->phone,
        ];
    }
}
