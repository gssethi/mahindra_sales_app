<?php
/**
 * Test Database Connection
 * Access: http://localhost:8000/api/test_db.php
 */

header('Content-Type: application/json');

try {
    require_once __DIR__ . '/config/config.php';
    require_once __DIR__ . '/config/database.php';
    
    $db = Database::getInstance();
    
    // Test query
    $stmt = $db->query('SELECT 1 as test');
    $result = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Database connection successful',
        'test' => $result
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed',
        'error' => $e->getMessage(),
        'file' => basename($e->getFile()),
        'line' => $e->getLine()
    ]);
}

