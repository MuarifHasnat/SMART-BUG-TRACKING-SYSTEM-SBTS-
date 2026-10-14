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
    public function index(Issue $issue): JsonResponse
    {
        return response()->json(['data' => $issue->attachments()->latest()->get()]);
    }

    public function store(Request $request, Issue $issue, CloudinaryService $storage): JsonResponse
    {
        $request->validate(['file' => ['required', 'file', 'max:10240', 'mimes:png,jpg,jpeg,gif,webp,pdf,txt,log,zip']]);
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
        return response()->json(['data' => $attachment], 201);
    }

    public function destroy(Issue $issue, Attachment $attachment): JsonResponse
    {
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

        return response()->json(['message' => 'Attachment removed.']);
    }
}
