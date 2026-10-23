<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ProjectController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1')->name('login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

Route::middleware('auth:sanctum')->prefix('projects')->group(function () {
    Route::get('/', [ProjectController::class, 'index']);
    Route::post('/', [ProjectController::class, 'store']);
    Route::post('/{project}/members', [ProjectController::class, 'assignMembers']);
    Route::delete('/{project}', [ProjectController::class, 'destroy']);
});

Route::middleware('auth:sanctum')->prefix('issues/{issue}/comments')->group(function () {
    Route::get('/', [CommentController::class, 'index']);
    Route::post('/', [CommentController::class, 'store'])->middleware('throttle:30,1');
    Route::delete('/{comment}', [CommentController::class, 'destroy']);
});

Route::middleware('auth:sanctum')->get('/users', function () {
    return response()->json([
        'data' => User::query()->select('id', 'name', 'email', 'role')->orderBy('name')->get()
    ]);
});