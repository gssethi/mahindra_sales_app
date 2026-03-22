<?php
/**
 * Dashboard Routes
 * /api/dashboard/*
 */

// Load dependencies only if not already loaded
if (!class_exists('Database')) {
    require_once __DIR__ . '/../config/database.php';
}
if (!function_exists('authenticate')) {
    require_once __DIR__ . '/../middleware/auth.php';
}
require_once __DIR__ . '/../middleware/cors.php';

header('Content-Type: application/json');

// Authenticate user
$user = authenticate();

$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = array_filter(explode('/', trim(parse_url($path, PHP_URL_PATH), '/')));
$pathParts = array_values($pathParts);

$userId = (int)$user['id'];

// Route: GET /api/dashboard
if ($method === 'GET' && count($pathParts) === 2) {
    try {
        $currentMonth = (int)date('n'); // 1-12
        $currentYear = (int)date('Y');
        
        // Debug: Log what we're querying
        error_log("Dashboard query for user $userId, month $currentMonth, year $currentYear");
        
        // Always calculate metrics from actual data (real-time)
        $stmt = $db->query(
            'SELECT COUNT(*) as count FROM customers 
             WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?',
            [$userId, $currentMonth, $currentYear]
        );
        $newCustomersCount = (int)$stmt->fetch()['count'];
        error_log("New customers count: $newCustomersCount");
        
        $stmt = $db->query(
            'SELECT COUNT(*) as count FROM enquiries 
             WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?',
            [$userId, $currentMonth, $currentYear]
        );
        $enquiriesCount = (int)$stmt->fetch()['count'];
        error_log("Enquiries count: $enquiriesCount");
        
        // Calculate tractors sold (from enquiries with status 'completed')
        $stmt = $db->query(
            'SELECT COALESCE(SUM(quantity), 0) as count FROM enquiries 
             WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ? 
             AND status = ?',
            [$userId, $currentMonth, $currentYear, 'completed']
        );
        $tractorsSoldCount = (int)$stmt->fetch()['count'];
        error_log("Tractors sold count: $tractorsSoldCount");
        
        $monthlyMetrics = [
            'new_customers' => $newCustomersCount,
            'enquiries' => $enquiriesCount,
            'tractors_sold' => $tractorsSoldCount
        ];
        
        // Update sales_metrics table for caching
        try {
            $db->query(
                'INSERT INTO sales_metrics (user_id, month, year, new_customers, enquiries, tractors_sold)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE 
                 new_customers = VALUES(new_customers),
                 enquiries = VALUES(enquiries),
                 tractors_sold = VALUES(tractors_sold)',
                [
                    $userId,
                    $currentMonth,
                    $currentYear,
                    $monthlyMetrics['new_customers'],
                    $monthlyMetrics['enquiries'],
                    $monthlyMetrics['tractors_sold']
                ]
            );
        } catch (Exception $e) {
            // Ignore metrics update errors - shouldn't break dashboard
            error_log("Error updating sales metrics: " . $e->getMessage());
        }
        
        // Get upcoming follow-ups (today and future, only for open enquiries)
        $today = date('Y-m-d');
        try {
            // Try with closure_status filter (new schema)
            $stmt = $db->query(
                'SELECT f.*, 
                 c.first_name, c.middle_name, c.last_name, c.mobile,
                 e.enquiry_type, e.priority, e.status as enquiry_status
                 FROM follow_ups f
                 LEFT JOIN customers c ON f.customer_id = c.id
                 LEFT JOIN enquiries e ON f.enquiry_id = e.id
                 WHERE f.assigned_to = ? 
                   AND f.follow_up_date >= ?
                   AND f.status = ?
                   AND (e.status IS NULL OR e.status NOT IN ("won", "lost"))
                   AND (f.closure_status IS NULL OR f.closure_status = "open" OR f.closure_status = "")
                 ORDER BY f.follow_up_date ASC, f.follow_up_time ASC
                 LIMIT 20',
                [$userId, $today, 'pending']
            );
        } catch (Exception $e) {
            // Fallback: without closure_status (old schema)
            $errorMsg = strtolower($e->getMessage());
            if (stripos($errorMsg, 'closure_status') !== false || 
                stripos($errorMsg, 'unknown column') !== false) {
                $stmt = $db->query(
                    'SELECT f.*, 
                     c.first_name, c.middle_name, c.last_name, c.mobile,
                     e.enquiry_type, e.priority, e.status as enquiry_status
                     FROM follow_ups f
                     LEFT JOIN customers c ON f.customer_id = c.id
                     LEFT JOIN enquiries e ON f.enquiry_id = e.id
                     WHERE f.assigned_to = ? 
                       AND f.follow_up_date >= ?
                       AND f.status = ?
                       AND (e.status IS NULL OR e.status NOT IN ("won", "lost"))
                     ORDER BY f.follow_up_date ASC, f.follow_up_time ASC
                     LIMIT 20',
                    [$userId, $today, 'pending']
                );
            } else {
                throw $e;
            }
        }
        $followUps = $stmt->fetchAll();
        
        // Get recent enquiries
        $stmt = $db->query(
            'SELECT e.*, 
             c.first_name, c.middle_name, c.last_name, c.mobile
             FROM enquiries e
             LEFT JOIN customers c ON e.customer_id = c.id
             WHERE e.created_by = ?
             ORDER BY e.created_at DESC
             LIMIT 5',
            [$userId]
        );
        $recentEnquiries = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => [
                'monthlyMetrics' => $monthlyMetrics,
                'followUpsToday' => $followUps,
                'recentEnquiries' => $recentEnquiries
            ]
        ]);
    } catch (Exception $e) {
        error_log("Get dashboard error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch dashboard data'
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

