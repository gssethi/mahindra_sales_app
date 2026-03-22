<?php
/**
 * Authentication Middleware
 * Verifies JWT token and sets user context
 */

require_once __DIR__ . '/../utils/jwt.php';
require_once __DIR__ . '/../config/database.php';

/**
 * Authenticate user via JWT token
 * Sets $GLOBALS['current_user'] on success
 * Returns false on failure
 */
function authenticate() {
    $token = getTokenFromHeader();
    
    if (!$token) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'No token provided'
        ]);
        exit;
    }
    
    $decoded = verifyToken($token);
    if (!$decoded) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid or expired token'
        ]);
        exit;
    }
    
    // Get user from database to verify still exists and not disabled
    $db = Database::getInstance();
    $stmt = $db->query(
        'SELECT id, username, name, role, disabled FROM users WHERE id = ?',
        [$decoded['userId']]
    );
    $user = $stmt->fetch();
    
    if (!$user || $user['disabled']) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'User not found or account disabled'
        ]);
        exit;
    }
    
    // Set current user in global scope
    $GLOBALS['current_user'] = $user;
    return $user;
}

/**
 * Require admin role
 */
function requireAdmin() {
    $user = authenticate();
    
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'Admin access required'
        ]);
        exit;
    }
    
    return $user;
}

/**
 * Get current authenticated user
 */
function getCurrentUser() {
    return $GLOBALS['current_user'] ?? null;
}

