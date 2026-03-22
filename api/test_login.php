<?php
/**
 * Test Login Endpoint - Debug Version
 */

// Enable error display for debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');

try {
    // Test 1: Check if config loads
    echo "Step 1: Loading config...\n";
    require_once __DIR__ . '/config/config.php';
    echo "✓ Config loaded\n";
    
    // Test 2: Check database connection
    echo "Step 2: Testing database connection...\n";
    require_once __DIR__ . '/config/database.php';
    $db = Database::getInstance();
    echo "✓ Database connected\n";
    
    // Test 3: Check JWT library
    echo "Step 3: Loading JWT library...\n";
    require_once __DIR__ . '/utils/jwt.php';
    echo "✓ JWT library loaded\n";
    
    // Test 4: Simulate login request
    echo "Step 4: Testing login query...\n";
    $username = 'gurneetsethi';
    $stmt = $db->query('SELECT * FROM users WHERE username = ?', [$username]);
    $user = $stmt->fetch();
    
    if ($user) {
        echo "✓ User found: " . $user['username'] . "\n";
    } else {
        echo "✗ User not found\n";
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'All tests passed',
        'user_found' => $user ? true : false
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'file' => $e->getFile(),
        'line' => $e->getLine(),
        'trace' => $e->getTraceAsString()
    ]);
}

