<?php
/**
 * Authentication Routes
 * /api/auth/*
 */

// Register shutdown function to catch fatal errors
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== NULL && in_array($error['type'], [E_ERROR, E_CORE_ERROR, E_COMPILE_ERROR, E_PARSE])) {
        // Don't try to set headers if already sent
        if (!headers_sent()) {
            header('Content-Type: application/json');
        }
        // Output JSON error
        $output = json_encode([
            'success' => false,
            'message' => 'Fatal error occurred',
            'error' => $error['message'],
            'file' => basename($error['file']),
            'line' => $error['line']
        ]);
        echo $output;
    }
});

// Load dependencies only if not already loaded
if (!class_exists('Database')) {
    require_once __DIR__ . '/../config/database.php';
}
if (!function_exists('generateToken')) {
    require_once __DIR__ . '/../utils/jwt.php';
}

try {
} catch (Throwable $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Failed to initialize: ' . $e->getMessage(),
        'file' => basename($e->getFile()),
        'line' => $e->getLine()
    ]);
    exit;
}

header('Content-Type: application/json');

// Get database instance with error handling
try {
    $db = Database::getInstance();
} catch (Throwable $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed',
        'error' => $e->getMessage(),
        'file' => basename($e->getFile()),
        'line' => $e->getLine()
    ]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = explode('/', trim(parse_url($path, PHP_URL_PATH), '/'));

// Route: POST /api/auth/login
if ($method === 'POST' && end($pathParts) === 'login') {
    try {
        $input = file_get_contents('php://input');
        if (empty($input)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Request body is empty'
            ]);
            exit;
        }
        
        $data = json_decode($input, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Invalid JSON: ' . json_last_error_msg()
            ]);
            exit;
        }
        
        $username = $data['username'] ?? '';
        $password = $data['password'] ?? '';
        
        if (empty($username) || empty($password)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Username and password are required'
            ]);
            exit;
        }
        
        $stmt = $db->query('SELECT * FROM users WHERE username = ?', [$username]);
        $user = $stmt->fetch();
        
        if (!$user) {
            http_response_code(401);
            echo json_encode([
                'success' => false,
                'message' => 'Invalid username or password'
            ]);
            exit;
        }
        
        // Check if user is disabled
        if ($user['disabled']) {
            http_response_code(401);
            echo json_encode([
                'success' => false,
                'message' => 'Your account has been disabled. Please contact administrator.'
            ]);
            exit;
        }
        
        // Verify password
        $isValidPassword = password_verify($password, $user['password']);
        
        // For development: if password is not hashed, check plain password
        $isPlainPassword = $password === $user['password'] && strpos($user['password'], '$2y$') !== 0;
        
        if (!$isValidPassword && !$isPlainPassword) {
            http_response_code(401);
            echo json_encode([
                'success' => false,
                'message' => 'Invalid username or password'
            ]);
            exit;
        }
        
        // Check if first login (password change required)
        if ($user['first_login'] || $user['temporary_password']) {
            echo json_encode([
                'success' => true,
                'requiresPasswordChange' => true,
                'message' => 'Please change your password',
                'user' => [
                    'id' => (int)$user['id'],
                    'username' => $user['username'],
                    'name' => $user['name'],
                    'role' => $user['role']
                ]
            ]);
            exit;
        }
        
        // Generate JWT token
        $token = generateToken([
            'userId' => (int)$user['id'],
            'username' => $user['username'],
            'role' => $user['role']
        ]);
        
        echo json_encode([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => (int)$user['id'],
                'username' => $user['username'],
                'name' => $user['name'],
                'role' => $user['role']
            ]
        ]);
    } catch (Throwable $e) {
        error_log("Login error: " . $e->getMessage() . " | File: " . $e->getFile() . " | Line: " . $e->getLine());
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode([
            'success' => false,
            'message' => 'Internal server error',
            'error' => $e->getMessage(),
            'file' => basename($e->getFile()),
            'line' => $e->getLine()
        ]);
        exit;
    }
    exit;
}

// Route: POST /api/auth/change-password
if ($method === 'POST' && end($pathParts) === 'change-password') {
    $data = json_decode(file_get_contents('php://input'), true);
    $username = $data['username'] ?? '';
    $newPassword = $data['newPassword'] ?? '';
    
    if (empty($username) || empty($newPassword)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Username and new password are required'
        ]);
        exit;
    }
    
    if (strlen($newPassword) < 6) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Password must be at least 6 characters long'
        ]);
        exit;
    }
    
    try {
        $hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT);
        $db->query(
            'UPDATE users SET password = ?, first_login = 0, temporary_password = 0 WHERE username = ?',
            [$hashedPassword, $username]
        );
        
        echo json_encode([
            'success' => true,
            'message' => 'Password changed successfully'
        ]);
    } catch (Exception $e) {
        error_log("Change password error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Internal server error'
        ]);
    }
    exit;
}

// Route: GET /api/auth/verify
if ($method === 'GET' && end($pathParts) === 'verify') {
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
    
    try {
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
        
        echo json_encode([
            'success' => true,
            'user' => [
                'id' => (int)$user['id'],
                'username' => $user['username'],
                'name' => $user['name'],
                'role' => $user['role']
            ]
        ]);
    } catch (Exception $e) {
        error_log("Verify token error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Internal server error'
        ]);
    }
    exit;
}

// 404 - Route not found
http_response_code(404);
echo json_encode([
    'success' => false,
    'message' => 'Route not found'
]);

