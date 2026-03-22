<?php
/**
 * CORS Middleware
 * Sets CORS headers for API requests
 */

require_once __DIR__ . '/../config/config.php';

function setCorsHeaders() {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? null;
    $allowedOrigin = null;
    
    // Check if origin is in allowed list
    if ($origin && in_array($origin, ALLOWED_ORIGINS)) {
        $allowedOrigin = $origin;
    } elseif ($origin) {
        // Check if origin is a local network IP (for mobile testing)
        $hostname = parse_url($origin, PHP_URL_HOST);
        if ($hostname && (
            preg_match('/^192\.168\./', $hostname) ||
            preg_match('/^10\./', $hostname) ||
            preg_match('/^172\.(1[6-9]|2[0-9]|3[0-1])\./', $hostname) ||
            $hostname === 'localhost' ||
            $hostname === '127.0.0.1'
        )) {
            $allowedOrigin = $origin;
        }
    }
    
    // If wildcard is allowed and no specific origin, allow all (but can't use credentials)
    if (!$allowedOrigin && in_array('*', ALLOWED_ORIGINS)) {
        header("Access-Control-Allow-Origin: *");
        // Can't use credentials with wildcard
        header("Access-Control-Allow-Credentials: false");
    } elseif ($allowedOrigin) {
        header("Access-Control-Allow-Origin: $allowedOrigin");
        header("Access-Control-Allow-Credentials: true");
    }
    
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
    header("Access-Control-Max-Age: 86400");
    
    // Handle preflight OPTIONS request
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

// Set CORS headers
setCorsHeaders();

