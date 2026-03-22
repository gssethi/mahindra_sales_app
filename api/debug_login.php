<?php
/**
 * Debug Login - Direct Access
 * Access: http://localhost:8000/api/debug_login.php
 */

// Enable all error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('html_errors', 0);

header('Content-Type: application/json');

echo "Step 1: Starting debug...\n";

try {
    echo "Step 2: Loading config...\n";
    require_once __DIR__ . '/config/config.php';
    echo "✓ Config loaded\n";
} catch (Exception $e) {
    echo json_encode(['error' => 'Config failed: ' . $e->getMessage()]);
    exit;
}

try {
    echo "Step 3: Loading database...\n";
    require_once __DIR__ . '/config/database.php';
    echo "✓ Database class loaded\n";
} catch (Exception $e) {
    echo json_encode(['error' => 'Database class failed: ' . $e->getMessage()]);
    exit;
}

try {
    echo "Step 4: Getting database instance...\n";
    $db = Database::getInstance();
    echo "✓ Database instance created\n";
} catch (Exception $e) {
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

try {
    echo "Step 5: Loading JWT...\n";
    require_once __DIR__ . '/utils/jwt.php';
    echo "✓ JWT loaded\n";
} catch (Exception $e) {
    echo json_encode(['error' => 'JWT failed: ' . $e->getMessage()]);
    exit;
}

try {
    echo "Step 6: Testing query...\n";
    $stmt = $db->query('SELECT COUNT(*) as count FROM users');
    $result = $stmt->fetch();
    echo "✓ Query successful: " . $result['count'] . " users\n";
} catch (Exception $e) {
    echo json_encode(['error' => 'Query failed: ' . $e->getMessage()]);
    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'All checks passed',
    'user_count' => $result['count']
]);

