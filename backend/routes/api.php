<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/issues', function (Request $request) {
    return response()->json([
        'data' => [
            [
                'id' => 101,
                'title' => 'Authentication token expires unexpectedly',
                'status' => 'OPEN',
                'priority' => 'CRITICAL',
                'order_index' => 0,
                'assignee' => ['name' => 'Muarif Hasnat']
            ],
            [
                'id' => 102,
                'title' => 'Vite asset path broken on production build',
                'status' => 'IN_PROGRESS',
                'priority' => 'HIGH',
                'order_index' => 1,
                'assignee' => ['name' => 'Hasib Hasan']
            ],
            [
                'id' => 103,
                'title' => 'Optimize SQL queries on analytics dashboard',
                'status' => 'IN_REVIEW',
                'priority' => 'MEDIUM',
                'order_index' => 2,
                'assignee' => ['name' => 'Wasi Rahman']
            ],
            [
                'id' => 104,
                'title' => 'Implement responsive drawer on mobile view',
                'status' => 'RESOLVED',
                'priority' => 'LOW',
                'order_index' => 3,
                'assignee' => ['name' => 'Muarif Hasnat']
            ]
        ]
    ]);
});

Route::patch('/issues/{id}/status', function (Request $request, $id) {
    return response()->json(['success' => true]);
});

Route::get('/issues/check-duplicate', function () {
    return response()->json(['duplicates' => []]);
});