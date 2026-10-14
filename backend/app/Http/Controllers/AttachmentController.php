<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use App\Models\Issue;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
}
