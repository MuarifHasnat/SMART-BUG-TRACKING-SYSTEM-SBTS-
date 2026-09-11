<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, Accept");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (str_starts_with($uri, '/api/issues')) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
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
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Not Found']);