<?php

use App\Http\Controllers\IssueController;
use App\Http\Controllers\AttachmentController;
use Illuminate\Support\Facades\Route;

Route::prefix('issues')->group(function () {
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/', [IssueController::class, 'index']);
        Route::post('/', [IssueController::class, 'store']);
        Route::get('/check-duplicate', [IssueController::class, 'checkDuplicate']);
        Route::patch('/{issue}/status', [IssueController::class, 'updateStatus']);
        Route::patch('/{issue}', [IssueController::class, 'update']);
        Route::delete('/{issue}', [IssueController::class, 'destroy']);
        Route::get('/{issue}/attachments', [AttachmentController::class, 'index']);
        Route::post('/{issue}/attachments', [AttachmentController::class, 'store']);
        Route::delete('/{issue}/attachments/{attachment}', [AttachmentController::class, 'destroy']);
    });
});
