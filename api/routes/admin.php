<?php
/**
 * Admin Routes
 * /api/admin/*
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../middleware/cors.php';

header('Content-Type: application/json');

// Authenticate and require admin role
$user = requireAdmin();

$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = array_filter(explode('/', trim(parse_url($path, PHP_URL_PATH), '/')));
$pathParts = array_values($pathParts);

// Route: GET /api/admin/users
if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'users') {
    try {
        $stmt = $db->query(
            'SELECT id, username, name, role, disabled, first_login, temporary_password, created_at 
             FROM users 
             ORDER BY created_at DESC'
        );
        
        $users = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $users
        ]);
    } catch (Exception $e) {
        error_log("Get users error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch users'
        ]);
    }
    exit;
}

// Route: POST /api/admin/users
if ($method === 'POST' && count($pathParts) === 3 && $pathParts[2] === 'users') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $username = $data['username'] ?? '';
        $password = $data['password'] ?? '';
        $name = $data['name'] ?? '';
        $role = $data['role'] ?? 'salesman';
        
        if (empty($username) || empty($password) || empty($name)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Username, password, and name are required'
            ]);
            exit;
        }
        
        // Check if username exists
        $stmt = $db->query('SELECT id FROM users WHERE username = ?', [$username]);
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Username already exists'
            ]);
            exit;
        }
        
        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        
        // Insert user
        $db->query(
            'INSERT INTO users (username, password, name, role, first_login, temporary_password) 
             VALUES (?, ?, ?, ?, 1, 1)',
            [$username, $hashedPassword, $name, $role]
        );
        
        $userId = $db->lastInsertId();
        
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'User created successfully',
            'data' => [
                'id' => $userId,
                'username' => $username,
                'name' => $name,
                'role' => $role,
                'temporaryPassword' => $password
            ]
        ]);
    } catch (Exception $e) {
        error_log("Create user error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to create user'
        ]);
    }
    exit;
}

// Route: POST /api/admin/users/:id/reset-password
if ($method === 'POST' && count($pathParts) === 5 && $pathParts[2] === 'users' && 
    is_numeric($pathParts[3]) && $pathParts[4] === 'reset-password') {
    try {
        $id = (int)$pathParts[3];
        
        // Generate temporary password (8 characters, alphanumeric)
        $tempPassword = strtoupper(substr(bin2hex(random_bytes(4)), 0, 8));
        
        // Hash password
        $hashedPassword = password_hash($tempPassword, PASSWORD_BCRYPT);
        
        $db->query(
            'UPDATE users SET password = ?, first_login = 1, temporary_password = 1 WHERE id = ?',
            [$hashedPassword, $id]
        );
        
        echo json_encode([
            'success' => true,
            'message' => 'Password reset successfully',
            'data' => [
                'temporaryPassword' => $tempPassword
            ]
        ]);
    } catch (Exception $e) {
        error_log("Reset password error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to reset password'
        ]);
    }
    exit;
}

// Route: PUT /api/admin/users/:id/toggle-disable
if ($method === 'PUT' && count($pathParts) === 5 && $pathParts[2] === 'users' && 
    is_numeric($pathParts[3]) && $pathParts[4] === 'toggle-disable') {
    try {
        $id = (int)$pathParts[3];
        
        // Get current status
        $stmt = $db->query('SELECT disabled FROM users WHERE id = ?', [$id]);
        $user = $stmt->fetch();
        
        if (!$user) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'User not found'
            ]);
            exit;
        }
        
        $newStatus = !((bool)$user['disabled']);
        
        $db->query('UPDATE users SET disabled = ? WHERE id = ?', [$newStatus ? 1 : 0, $id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'User ' . ($newStatus ? 'disabled' : 'enabled') . ' successfully',
            'data' => ['disabled' => $newStatus]
        ]);
    } catch (Exception $e) {
        error_log("Toggle disable error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update user status'
        ]);
    }
    exit;
}

// Route: GET /api/admin/reports/customers
if ($method === 'GET' && count($pathParts) === 4 && $pathParts[2] === 'reports' && $pathParts[3] === 'customers') {
    try {
        $from = $_GET['from'] ?? null;
        $to = $_GET['to'] ?? null;
        $salesmanId = $_GET['salesman_id'] ?? null;
        $search = $_GET['search'] ?? null;

        $query = 'SELECT c.id, c.first_name, c.middle_name, c.last_name, c.mobile, c.address, c.created_at,
                         u.id as salesman_id, u.name as salesman_name
                  FROM customers c
                  LEFT JOIN users u ON c.created_by = u.id
                  WHERE 1=1';
        $params = [];

        if (!empty($salesmanId)) {
            $query .= ' AND c.created_by = ?';
            $params[] = $salesmanId;
        }

        if (!empty($from)) {
            $query .= ' AND DATE(c.created_at) >= ?';
            $params[] = $from;
        }

        if (!empty($to)) {
            $query .= ' AND DATE(c.created_at) <= ?';
            $params[] = $to;
        }

        if (!empty($search)) {
            $query .= ' AND (CONCAT_WS(" ", c.first_name, c.middle_name, c.last_name) LIKE ? 
                         OR c.mobile LIKE ? 
                         OR c.address LIKE ? 
                         OR u.name LIKE ?)';
            $searchTerm = '%' . $search . '%';
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }

        $query .= ' ORDER BY c.created_at DESC';

        $stmt = $db->query($query, $params);
        $customers = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'data' => $customers
        ]);
    } catch (Exception $e) {
        error_log("Get customer report error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch customer report'
        ]);
    }
    exit;
}

// Route: GET /api/admin/reports/enquiries
if ($method === 'GET' && count($pathParts) === 4 && $pathParts[2] === 'reports' && $pathParts[3] === 'enquiries') {
    try {
        $from = $_GET['from'] ?? null;
        $to = $_GET['to'] ?? null;
        $salesmanId = $_GET['salesman_id'] ?? null;
        $search = $_GET['search'] ?? null;

        $query = 'SELECT e.id, e.enquiry_type, e.priority, e.mahindra_model, e.quantity, e.status, e.created_at,
                         c.first_name, c.middle_name, c.last_name, c.mobile,
                         u.id as salesman_id, u.name as salesman_name
                  FROM enquiries e
                  LEFT JOIN customers c ON e.customer_id = c.id
                  LEFT JOIN users u ON e.created_by = u.id
                  WHERE 1=1';
        $params = [];

        if (!empty($salesmanId)) {
            $query .= ' AND e.created_by = ?';
            $params[] = $salesmanId;
        }

        if (!empty($from)) {
            $query .= ' AND DATE(e.created_at) >= ?';
            $params[] = $from;
        }

        if (!empty($to)) {
            $query .= ' AND DATE(e.created_at) <= ?';
            $params[] = $to;
        }

        if (!empty($search)) {
            $query .= ' AND (CONCAT_WS(" ", c.first_name, c.middle_name, c.last_name) LIKE ?
                         OR c.mobile LIKE ?
                         OR e.mahindra_model LIKE ?
                         OR e.enquiry_type LIKE ?
                         OR e.priority LIKE ?
                         OR e.status LIKE ?
                         OR u.name LIKE ?)';
            $searchTerm = '%' . $search . '%';
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }

        $query .= ' ORDER BY e.created_at DESC';

        $stmt = $db->query($query, $params);
        $enquiries = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'data' => $enquiries
        ]);
    } catch (Exception $e) {
        error_log("Get enquiries report error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch enquiries report'
        ]);
    }
    exit;
}

// Route: GET /api/admin/stats
if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'stats') {
    try {
        $stmt = $db->query('SELECT COUNT(*) as count FROM customers');
        $customerCount = $stmt->fetch()['count'];
        
        $stmt = $db->query('SELECT COUNT(*) as count FROM enquiries');
        $enquiryCount = $stmt->fetch()['count'];
        
        $stmt = $db->query('SELECT COUNT(*) as count FROM users');
        $userCount = $stmt->fetch()['count'];
        
        $stmt = $db->query('SELECT COUNT(*) as count FROM users WHERE disabled = 0');
        $activeUserCount = $stmt->fetch()['count'];
        
        echo json_encode([
            'success' => true,
            'data' => [
                'totalCustomers' => (int)$customerCount,
                'totalEnquiries' => (int)$enquiryCount,
                'totalUsers' => (int)$userCount,
                'activeUsers' => (int)$activeUserCount
            ]
        ]);
    } catch (Exception $e) {
        error_log("Get stats error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch statistics'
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

