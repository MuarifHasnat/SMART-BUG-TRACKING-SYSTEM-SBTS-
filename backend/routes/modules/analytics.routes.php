<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AnalyticsController;
use Illuminate\Support\Facades\Route;

Route::prefix('analytics')->group(function () {
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/dashboard', [AnalyticsController::class, 'dashboard']);
        Route::get('/burndown', [AnalyticsController::class, 'burndown']);
        Route::get('/export-pdf', [AnalyticsController::class, 'exportPdf']);
        Route::get('/export/issues-csv', [AnalyticsController::class, 'exportIssuesCsv']);
        Route::get('/export/workload-csv', [AnalyticsController::class, 'exportWorkloadCsv']);
        Route::get('/system-health', [AnalyticsController::class, 'systemHealth']);
    });
});

Route::prefix('reports')->group(function () {
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/sprint/pdf', [AnalyticsController::class, 'exportPdf']);
        Route::get('/issues/csv', [AnalyticsController::class, 'exportIssuesCsv']);
        Route::get('/workload/csv', [AnalyticsController::class, 'exportWorkloadCsv']);
    });
});

Route::prefix('admin')->group(function () {
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/users', [AdminController::class, 'index']);
        Route::patch('/users/{user}/role', [AdminController::class, 'updateRole']);
        Route::delete('/users/{user}', [AdminController::class, 'destroy']);
    });
});
