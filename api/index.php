<?php
/**
 * Main API Entry Point
 * Routes all API requests to appropriate handlers
 */

// Disable HTML error output - return JSON only
ini_set('display_errors', 0);
ini_set('html_errors', 0);
error_reporting(E_ALL);

// Don't use output buffering - it might be causing issues
// ob_start();

// Set error handler to return JSON
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    if (error_reporting() === 0) return false;
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Server error occurred',
        'error' => $errstr,
        'file' => basename($errfile),
        'line' => $errline
    ]);
    exit;
});

// Set exception handler
set_exception_handler(function($exception) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Server error occurred',
        'error' => $exception->getMessage(),
        'file' => basename($exception->getFile()),
        'line' => $exception->getLine()
    ]);
    exit;
});

// Include CORS headers first
try {
    require_once __DIR__ . '/middleware/cors.php';
} catch (Exception $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Failed to load CORS middleware: ' . $e->getMessage()
    ]);
    exit;
}

// Set response content type
header('Content-Type: application/json');

// Get request path
$requestUri = $_SERVER['REQUEST_URI'] ?? '';
$path = parse_url($requestUri, PHP_URL_PATH);
$pathParts = array_filter(explode('/', trim($path, '/')));
$pathParts = array_values($pathParts);

// Route structure: /api/{module}/{action}
// Example: /api/auth/login, /api/customers, /api/customers/123

if (count($pathParts) < 2 || $pathParts[0] !== 'api') {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'API route not found'
    ]);
    exit;
}

$module = $pathParts[1] ?? '';

// Health check
if ($module === 'health') {
    echo json_encode([
        'status' => 'OK',
        'message' => 'API is running'
    ]);
    exit;
}

// Route to appropriate module
$routeFile = __DIR__ . '/routes/' . $module . '.php';

// Handle route aliases
$routeMap = [
    'tractor-models' => 'tractor_models',
    'tractor_models' => 'tractor_models',
    'follow-ups' => 'followups',
    'followups' => 'followups',
    'follow_ups' => 'followups'
];

if (isset($routeMap[$module])) {
    $routeFile = __DIR__ . '/routes/' . $routeMap[$module] . '.php';
}

// Serve static files from uploads directory
if ($module === 'uploads' && count($pathParts) >= 3) {
    $filePath = __DIR__ . '/uploads/' . implode('/', array_slice($pathParts, 2));
    
    if (file_exists($filePath) && is_file($filePath)) {
        $mimeType = mime_content_type($filePath);
        header('Content-Type: ' . $mimeType);
        header('Access-Control-Allow-Origin: *');
        header('Cache-Control: public, max-age=31536000');
        readfile($filePath);
        exit;
    } else {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'File not found'
        ]);
        exit;
    }
}

if (file_exists($routeFile)) {
    try {
        require_once $routeFile;
    } catch (Throwable $e) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => false,
            'message' => 'Route error: ' . $e->getMessage(),
            'file' => basename($e->getFile()),
            'line' => $e->getLine()
        ]);
    }
} else {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'API endpoint not found: ' . $module
    ]);
}

