<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class CloudinaryService
{
    /** Store locally when Cloudinary credentials are absent; use a public Cloudinary upload when configured. */
    public function upload(UploadedFile $file, string $directory = 'issue-attachments'): array
    {
        if (config('services.cloudinary.cloud_name') && config('services.cloudinary.upload_preset')) {
            $response = \Illuminate\Support\Facades\Http::attach('file', file_get_contents($file->getRealPath()), $file->getClientOriginalName())
                ->post('https://api.cloudinary.com/v1_1/' . config('services.cloudinary.cloud_name') . '/auto/upload', [
                    'upload_preset' => config('services.cloudinary.upload_preset'),
                ])->throw()->json();
            return ['path' => $response['secure_url'], 'disk' => 'cloudinary'];
        }

        $storedPath = $file->store($directory, 'public');
        return ['path' => '/storage/' . ltrim($storedPath, '/'), 'disk' => 'public'];
    }
}
