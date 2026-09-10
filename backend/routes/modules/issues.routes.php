<?php

use App\Http\Controllers\IssueController;
use Illuminate\Support\Facades\Route;

Route::prefix('issues')->group(function () {
    Route::get('/', [IssueController::class, 'index']);
    Route::post('/', [IssueController::class, 'store']);
    Route::get('/check-duplicate', [IssueController::class, 'checkDuplicate']);
    Route::patch('/{issue}/status', [IssueController::class, 'updateStatus']);
});