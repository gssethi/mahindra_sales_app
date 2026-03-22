<?php
/**
 * Configuration File
 * Loads environment variables and sets up constants
 */

// Load environment variables from .env file (if exists)
// On GoDaddy, you might set these in cPanel Environment Variables instead
$envFile = __DIR__ . '/../.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue; // Skip comments
        list($key, $value) = explode('=', $line, 2);
        $_ENV[trim($key)] = trim($value);
    }
}

// Database configuration
if (!defined('DB_HOST')) define('DB_HOST', $_ENV['DB_HOST'] ?? 'localhost');
if (!defined('DB_USER')) define('DB_USER', $_ENV['DB_USER'] ?? 'root');
if (!defined('DB_PASS')) define('DB_PASS', $_ENV['DB_PASSWORD'] ?? '');
if (!defined('DB_NAME')) define('DB_NAME', $_ENV['DB_NAME'] ?? 'mahindra_sales');
if (!defined('DB_CHARSET')) define('DB_CHARSET', 'utf8mb4');

// JWT Configuration
if (!defined('JWT_SECRET')) define('JWT_SECRET', $_ENV['JWT_SECRET'] ?? 'your-secret-key-change-in-production');
if (!defined('JWT_ALGORITHM')) define('JWT_ALGORITHM', 'HS256');
if (!defined('JWT_EXPIRATION')) define('JWT_EXPIRATION', 7 * 24 * 60 * 60); // 7 days in seconds

// Upload configuration
if (!defined('UPLOAD_DIR')) define('UPLOAD_DIR', __DIR__ . '/../uploads/tractors/');
// Match PHP upload_max_filesize (2MB) - images should be compressed on frontend before upload
if (!defined('MAX_FILE_SIZE')) define('MAX_FILE_SIZE', 2 * 1024 * 1024); // 2MB (matching PHP upload_max_filesize)
if (!defined('ALLOWED_FILE_TYPES')) define('ALLOWED_FILE_TYPES', ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']);

// CORS configuration
if (!defined('ALLOWED_ORIGINS')) {
    // Default allowed origins for development
    $defaultOrigins = ['http://localhost:5173', 'http://localhost:3000'];
    
    // Add common local network IP patterns for mobile testing
    // Allow any IP in 192.168.x.x, 10.x.x.x, 172.16-31.x.x ranges
    $defaultOrigins[] = '*'; // Allow all origins in development (for mobile testing)
    
    define('ALLOWED_ORIGINS', isset($_ENV['ALLOWED_ORIGINS']) 
        ? explode(',', $_ENV['ALLOWED_ORIGINS']) 
        : $defaultOrigins);
}

// Ensure upload directory exists
if (!file_exists(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0755, true);
}

// Error reporting (disable HTML output, log errors)
ini_set('display_errors', 0); // Disable HTML error output
ini_set('log_errors', 1);
error_reporting(E_ALL);

// Suppress HTML error output
ini_set('html_errors', 0);

// Set timezone
date_default_timezone_set('UTC');

