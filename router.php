<?php
/**
 * Local Development Router
 * Run PHP server from project root: php -S localhost:8000 router.php
 * 
 * Routes /api/* requests to api/index.php
 */

$requestUri = $_SERVER['REQUEST_URI'] ?? '';
$path = parse_url($requestUri, PHP_URL_PATH);

// Route /api/* requests to api/index.php
if (strpos($path, '/api/') === 0) {
    $_SERVER['SCRIPT_NAME'] = '/api/index.php';
    $_SERVER['REQUEST_URI'] = $path;
    require_once __DIR__ . '/api/index.php';
    exit;
}

// For all other requests, return 404 or serve a simple message
http_response_code(404);
echo json_encode([
    'error' => 'Not Found',
    'message' => 'This is the API router. Use /api/* endpoints.',
    'example' => 'http://localhost:8000/api/health'
]);

