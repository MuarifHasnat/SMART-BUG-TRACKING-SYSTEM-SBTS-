<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use App\Models\Issue;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AttachmentController extends Controller
{
    public function index(Request $request, Issue $issue): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $attachments = \Illuminate\Support\Facades\Cache::remember(
            "issue_attachments_{$issue->id}",
            60,
            fn() => $issue->attachments()->latest()->get()
        );
        return response()->json(['data' => $attachments]);
    }

    public function store(Request $request, Issue $issue, CloudinaryService $storage): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        $request->validate(['file' => ['required', 'file', 'max:10240', 'mimes:png,jpg,jpeg,gif,webp,bmp,svg,jfif,pjpeg,pdf,txt,log,zip,doc,docx']]);
        $file = $request->file('file');
        $stored = $storage->upload($file);
        $attachment = Attachment::create([
            'issue_id' => $issue->id,
            'user_id' => $request->user()->id,
            'name' => $file->getClientOriginalName(),
            'path' => $stored['path'],
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
        ]);
        \Illuminate\Support\Facades\Cache::forget("issue_attachments_{$issue->id}");
        return response()->json(['data' => $attachment], 201);
    }

    public function destroy(Request $request, Issue $issue, Attachment $attachment): JsonResponse
    {
        $this->authorizeIssueProject($request, $issue);
        abort_unless($attachment->issue_id === $issue->id, 404);

        $path = parse_url($attachment->path, PHP_URL_PATH) ?: '';
        $publicPath = parse_url(config('filesystems.disks.public.url'), PHP_URL_PATH) ?: '/storage';
        $prefix = rtrim($publicPath, '/') . '/';

        if (str_starts_with($path, $prefix)) {
            $relativePath = substr($path, strlen($prefix));
            if (str_starts_with($relativePath, 'issue-attachments/') && !str_contains($relativePath, '..')) {
                Storage::disk('public')->delete($relativePath);
            }
        }

        $attachment->delete();
        \Illuminate\Support\Facades\Cache::forget("issue_attachments_{$issue->id}");

        return response()->json(['message' => 'Attachment removed.']);
    }

    private function authorizeIssueProject(Request $request, Issue $issue): void
    {
        $user = $request->user();
        $role = $user?->role instanceof \BackedEnum ? $user->role->value : ($user?->role ?? 'DEVELOPER');
        if (in_array($role, ['ADMIN', 'PROJECT_MANAGER'], true)) {
            return;
        }
        if (in_array($role, ['DEVELOPER', 'QA_TESTER'], true)) {
            abort_unless(
                $user->projects()->where('projects.id', $issue->project_id)->exists(),
                403,
                'You can only access issues in projects assigned to you.'
            );
        }
    }
}
