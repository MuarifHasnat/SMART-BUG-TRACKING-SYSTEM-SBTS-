<?php

namespace App\Http\Controllers;

use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    /**
     * Get the authenticated user's profile.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $cacheKey = "user_profile_{$user->id}";
        $data = \Illuminate\Support\Facades\Cache::remember($cacheKey, 60, function () use ($user) {
            $user->loadCount('projects');
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role instanceof \BackedEnum ? $user->role->value : $user->role,
                'avatar_url' => $user->avatar_url,
                'bio' => $user->bio,
                'phone' => $user->phone,
                'last_login_at' => $user->last_login_at?->toIso8601String(),
                'created_at' => $user->created_at?->toIso8601String(),
                'projects_count' => $user->projects_count ?? 0,
            ];
        });

        return response()->json(['data' => $data]);
    }

    /**
     * Update user profile information.
     */
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $user->fill([
            'name' => trim($validated['name']),
            'bio' => isset($validated['bio']) ? trim($validated['bio']) : null,
            'phone' => isset($validated['phone']) ? trim($validated['phone']) : null,
        ]);
        $user->save();
        \Illuminate\Support\Facades\Cache::forget("user_profile_{$user->id}");

        return response()->json([
            'message' => 'Profile updated successfully.',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role instanceof \BackedEnum ? $user->role->value : $user->role,
                'avatar_url' => $user->avatar_url,
                'bio' => $user->bio,
                'phone' => $user->phone,
                'last_login_at' => $user->last_login_at?->toIso8601String(),
                'created_at' => $user->created_at?->toIso8601String(),
            ],
        ]);
    }

    /**
     * Upload and update user avatar image.
     */
    public function uploadAvatar(Request $request, CloudinaryService $storage): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'file', 'max:10240', 'mimes:jpeg,png,jpg,webp,gif,svg,jfif,pjpeg'],
        ]);

        $user = $request->user();
        $file = $request->file('avatar');

        // Delete old avatar if stored locally
        $this->deleteLocalAvatar($user->avatar_url);

        // Upload via Cloudinary when configured, otherwise store in local public storage
        $stored = $storage->upload($file, 'avatars');
        $avatarUrl = $stored['path'];

        $user->avatar_url = $avatarUrl;
        $user->save();
        \Illuminate\Support\Facades\Cache::forget("user_profile_{$user->id}");

        return response()->json([
            'message' => 'Profile picture updated successfully.',
            'avatar_url' => $avatarUrl,
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role instanceof \BackedEnum ? $user->role->value : $user->role,
                'avatar_url' => $avatarUrl,
                'bio' => $user->bio,
                'phone' => $user->phone,
            ],
        ]);
    }

    /**
     * Remove the user's avatar.
     */
    public function removeAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        $this->deleteLocalAvatar($user->avatar_url);

        $user->avatar_url = null;
        $user->save();
        \Illuminate\Support\Facades\Cache::forget("user_profile_{$user->id}");

        return response()->json([
            'message' => 'Profile picture removed.',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role instanceof \BackedEnum ? $user->role->value : $user->role,
                'avatar_url' => null,
                'bio' => $user->bio,
                'phone' => $user->phone,
            ],
        ]);
    }

    /**
     * Update user password securely.
     */
    public function updatePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user = $request->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['The current password you entered is incorrect.'],
            ]);
        }

        $user->password = Hash::make($validated['new_password']);
        $user->save();

        return response()->json([
            'message' => 'Password updated successfully.',
        ]);
    }

    /**
     * Helper to delete local avatar file from public storage.
     */
    private function deleteLocalAvatar(?string $url): void
    {
        if (!$url) return;

        $path = parse_url($url, PHP_URL_PATH);
        if ($path && str_contains($path, '/avatars/')) {
            $relativePath = 'avatars/' . basename($path);
            if (Storage::disk('public')->exists($relativePath)) {
                Storage::disk('public')->delete($relativePath);
            }
        }
    }
}

