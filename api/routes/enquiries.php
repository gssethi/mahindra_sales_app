<?php
/**
 * Enquiry Routes
 * /api/enquiries/*
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../middleware/cors.php';
require_once __DIR__ . '/../utils/metrics.php';

header('Content-Type: application/json');

// Authenticate user
$user = authenticate();

$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = array_filter(explode('/', trim(parse_url($path, PHP_URL_PATH), '/')));
$pathParts = array_values($pathParts);

$userId = (int)$user['id'];
$userRole = $user['role'];

// Route: GET /api/enquiries
if ($method === 'GET' && count($pathParts) === 2) {
    try {
        $stmt = $db->query(
            'SELECT e.*, 
             c.first_name, c.middle_name, c.last_name, c.mobile, c.address,
             cl.latitude, cl.longitude, cl.area, cl.city, cl.state, cl.full_address,
             u.name as created_by_name
             FROM enquiries e
             LEFT JOIN customers c ON e.customer_id = c.id
             LEFT JOIN customer_locations cl ON c.id = cl.customer_id
             LEFT JOIN users u ON e.created_by = u.id
             ORDER BY e.created_at DESC'
        );
        
        $enquiries = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $enquiries
        ]);
    } catch (Exception $e) {
        error_log("Get enquiries error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch enquiries'
        ]);
    }
    exit;
}

// Route: GET /api/enquiries/my-enquiries
if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'my-enquiries') {
    try {
        $stmt = $db->query(
            'SELECT e.*, 
             c.first_name, c.middle_name, c.last_name, c.mobile, c.address,
             cl.latitude, cl.longitude, cl.area, cl.city, cl.state, cl.full_address
             FROM enquiries e
             LEFT JOIN customers c ON e.customer_id = c.id
             LEFT JOIN customer_locations cl ON c.id = cl.customer_id
             WHERE e.created_by = ?
             ORDER BY e.created_at DESC',
            [$userId]
        );
        
        $enquiries = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $enquiries
        ]);
    } catch (Exception $e) {
        error_log("Get my enquiries error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch enquiries'
        ]);
    }
    exit;
}

// Route: GET /api/enquiries/:id
if ($method === 'GET' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    try {
        $id = (int)$pathParts[2];
        
        $stmt = $db->query(
            'SELECT e.*, 
             c.first_name, c.middle_name, c.last_name, c.mobile, c.address, c.id as customer_id,
             u.name as created_by_name
             FROM enquiries e
             LEFT JOIN customers c ON e.customer_id = c.id
             LEFT JOIN users u ON e.created_by = u.id
             WHERE e.id = ?',
            [$id]
        );
        
        $enquiry = $stmt->fetch();
        
        if (!$enquiry) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Enquiry not found'
            ]);
            exit;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $enquiry
        ]);
    } catch (Exception $e) {
        error_log("Get enquiry error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch enquiry'
        ]);
    }
    exit;
}

// Route: POST /api/enquiries
if ($method === 'POST' && count($pathParts) === 2) {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $customerId = $data['customer_id'] ?? null;
        $enquiryType = $data['enquiry_type'] ?? '';
        $mahindraModel = $data['mahindra_model'] ?? null;
        $quantity = $data['quantity'] ?? 1;
        $priority = $data['priority'] ?? '';
        $purchaseTimeframe = $data['purchase_timeframe'] ?? null;
        $trolley = $data['trolley'] ?? false;
        $implements = $data['implements'] ?? false;
        $justdial = $data['justdial'] ?? false;
        $tractorLocation = $data['tractor_location'] ?? '';
        $registrationStatePreference = $data['registration_state_preference'] ?? '';
        $paymentMode = $data['payment_mode'] ?? 'cash';
        $customerData = $data['customer_data'] ?? null;
        $location = $data['location'] ?? null;
        
        // Validate required fields
        if (empty($enquiryType) || empty($priority)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Enquiry type and priority are required'
            ]);
            exit;
        }
        
        // Start transaction
        $db->beginTransaction();
        
        try {
            // Create new customer if customer_data is provided
            if ($customerData && !$customerId) {
                $firstName = $customerData['first_name'] ?? '';
                $middleName = $customerData['middle_name'] ?? null;
                $lastName = $customerData['last_name'] ?? '';
                $mobile = $customerData['mobile'] ?? '';
                $address = $customerData['address'] ?? '';
                
                if (empty($firstName) || empty($lastName) || empty($mobile) || empty($address)) {
                    throw new Exception('Customer data incomplete');
                }
                
                // Check if mobile exists
                $stmt = $db->query('SELECT id FROM customers WHERE mobile = ?', [$mobile]);
                $existing = $stmt->fetch();
                
                if ($existing) {
                    $customerId = (int)$existing['id'];
                } else {
                    // Create new customer
                    $db->query(
                        'INSERT INTO customers 
                         (first_name, middle_name, last_name, mobile, address, created_by) 
                         VALUES (?, ?, ?, ?, ?, ?)',
                        [$firstName, $middleName, $lastName, $mobile, $address, $userId]
                    );
                    $customerId = $db->lastInsertId();
                    
                    // Add location if provided
                    if ($location && isset($location['latitude']) && isset($location['longitude'])) {
                        $db->query(
                            'INSERT INTO customer_locations 
                             (customer_id, latitude, longitude, area, city, state, full_address) 
                             VALUES (?, ?, ?, ?, ?, ?, ?)',
                            [
                                $customerId,
                                $location['latitude'],
                                $location['longitude'],
                                $location['area'] ?? null,
                                $location['city'] ?? null,
                                $location['state'] ?? null,
                                $location['full_address'] ?? null
                            ]
                        );
                    }
                }
            }
            
            if (!$customerId) {
                throw new Exception('Customer ID is required');
            }
            
            // Create enquiry - check if new columns exist, use them if available
            try {
                // Try with all new columns first (for newer databases)
                $db->query(
                    'INSERT INTO enquiries 
                     (customer_id, enquiry_type, mahindra_model, quantity, priority, 
                      purchase_timeframe, trolley, implements, justdial, tractor_location, 
                      registration_state_preference, payment_mode, created_by) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [
                        $customerId,
                        $enquiryType,
                        $mahindraModel,
                        (int)$quantity,
                        $priority,
                        $purchaseTimeframe,
                        $trolley ? 1 : 0,
                        $implements ? 1 : 0,
                        $justdial ? 1 : 0,
                        $tractorLocation,
                        $registrationStatePreference,
                        $paymentMode,
                        $userId
                    ]
                );
            } catch (Exception $e) {
                // Fallback: try without new columns if they don't exist
                if (strpos($e->getMessage(), 'Unknown column') !== false || 
                    strpos($e->getMessage(), 'tractor_location') !== false ||
                    strpos($e->getMessage(), 'registration_state_preference') !== false ||
                    strpos($e->getMessage(), 'payment_mode') !== false) {
                    
                    // Try with justdial but without new fields
                    try {
                        $db->query(
                            'INSERT INTO enquiries 
                             (customer_id, enquiry_type, mahindra_model, quantity, priority, 
                              purchase_timeframe, trolley, implements, justdial, created_by) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                            [
                                $customerId,
                                $enquiryType,
                                $mahindraModel,
                                (int)$quantity,
                                $priority,
                                $purchaseTimeframe,
                                $trolley ? 1 : 0,
                                $implements ? 1 : 0,
                                $justdial ? 1 : 0,
                                $userId
                            ]
                        );
                    } catch (Exception $e2) {
                        // Final fallback: without justdial and new fields
                        if (strpos($e2->getMessage(), 'justdial') !== false) {
                            $db->query(
                                'INSERT INTO enquiries 
                                 (customer_id, enquiry_type, mahindra_model, quantity, priority, 
                                  purchase_timeframe, trolley, implements, created_by) 
                                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                                [
                                    $customerId,
                                    $enquiryType,
                                    $mahindraModel,
                                    (int)$quantity,
                                    $priority,
                                    $purchaseTimeframe,
                                    $trolley ? 1 : 0,
                                    $implements ? 1 : 0,
                                    $userId
                                ]
                            );
                        } else {
                            throw $e2;
                        }
                    }
                } else {
                    throw $e;
                }
            }
            
            $enquiryId = $db->lastInsertId();
            
            // Auto-create initial follow-up based on priority
            // Hot → 2 days, Warm → 5 days, Cold → 10 days
            $daysToAdd = 0;
            switch (strtolower($priority)) {
                case 'hot':
                    $daysToAdd = 2;
                    break;
                case 'warm':
                    $daysToAdd = 5;
                    break;
                case 'cold':
                    $daysToAdd = 10;
                    break;
                default:
                    $daysToAdd = 5; // Default to warm
                    break;
            }
            
            $nextFollowUpDate = date('Y-m-d', strtotime("+{$daysToAdd} days"));
            $nextFollowUpTime = '10:00:00'; // Default time
            
            // Update enquiry with next_follow_up_date (if column exists)
            // This is optional - if column doesn't exist, just skip it
            try {
                $db->query(
                    'UPDATE enquiries SET next_follow_up_date = ? WHERE id = ?',
                    [$nextFollowUpDate, $enquiryId]
                );
            } catch (Throwable $e) {
                // Column might not exist yet, ignore error - this is non-critical
                $errorMsg = strtolower($e->getMessage());
                if (stripos($errorMsg, 'next_follow_up_date') === false && 
                    stripos($errorMsg, 'unknown column') === false) {
                    // If it's not a column error, log it but don't fail
                    error_log("Could not update next_follow_up_date (non-critical): " . $e->getMessage());
                }
                // Silently continue - column doesn't exist yet
            }
            
            // Create initial follow-up record
            // IMPORTANT: This is optional - enquiry creation should succeed even if follow-up creation fails
            // Wrap in try-catch to ensure enquiry creation succeeds even if follow-up fails
            try {
                // Try to create follow-up - if it fails, we'll just log and continue
                // First check if follow_ups table exists by trying a simple query
                try {
                    // Try with new schema first (closure_status column)
                    $db->query(
                        'INSERT INTO follow_ups 
                         (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, 
                          status, closure_status, notes) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                        [
                            $enquiryId,
                            $customerId,
                            $userId,
                            $nextFollowUpDate,
                            $nextFollowUpTime,
                            'pending',
                            'open',
                            'Initial follow-up (auto-created)'
                        ]
                    );
                } catch (Throwable $e1) {
                    // If that fails, try without closure_status (old schema)
                    $errorMsg = strtolower($e1->getMessage());
                    try {
                        $db->query(
                            'INSERT INTO follow_ups 
                             (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, 
                              status, notes) 
                             VALUES (?, ?, ?, ?, ?, ?, ?)',
                            [
                                $enquiryId,
                                $customerId,
                                $userId,
                                $nextFollowUpDate,
                                $nextFollowUpTime,
                                'pending',
                                'Initial follow-up (auto-created)'
                            ]
                        );
                    } catch (Throwable $e2) {
                        // If both fail, just log it - enquiry creation should still succeed
                        error_log("Note: Could not auto-create follow-up for enquiry ID {$enquiryId}. Error: " . $e2->getMessage() . " - This is non-fatal.");
                    }
                }
            } catch (Throwable $e) {
                // Catch any unexpected errors - don't fail enquiry creation
                error_log("Note: Unexpected error creating follow-up: " . $e->getMessage() . " - This is non-fatal.");
            }
            
            $db->commit();
            
            // Update sales metrics (non-critical - don't fail if this errors)
            try {
                updateSalesMetrics($userId);
            } catch (Exception $metricsError) {
                error_log("Failed to update sales metrics: " . $metricsError->getMessage());
                // Continue - metrics update failure shouldn't break enquiry creation
            }
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Enquiry created successfully',
                'data' => ['id' => $enquiryId]
            ]);
        } catch (Exception $e) {
            $db->rollback();
            error_log("Transaction error in enquiry creation: " . $e->getMessage());
            error_log("Stack trace: " . $e->getTraceAsString());
            throw $e;
        }
    } catch (Exception $e) {
        error_log("Create enquiry error: " . $e->getMessage());
        error_log("Stack trace: " . $e->getTraceAsString());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage() ?: 'Failed to create enquiry',
            'error_details' => $e->getMessage() // Include error details for debugging
        ]);
    }
    exit;
}

// Route: PUT /api/enquiries/:id
if ($method === 'PUT' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    try {
        $id = (int)$pathParts[2];
        $data = json_decode(file_get_contents('php://input'), true);
        
        $enquiryType = $data['enquiry_type'] ?? '';
        $mahindraModel = $data['mahindra_model'] ?? null;
        $quantity = $data['quantity'] ?? 1;
        $priority = $data['priority'] ?? '';
        $purchaseTimeframe = $data['purchase_timeframe'] ?? null;
        $trolley = $data['trolley'] ?? false;
        $implements = $data['implements'] ?? false;
        $status = $data['status'] ?? 'pending';
        
        $db->query(
            'UPDATE enquiries 
             SET enquiry_type = ?, mahindra_model = ?, quantity = ?, priority = ?, 
                 purchase_timeframe = ?, trolley = ?, implements = ?, status = ? 
             WHERE id = ?',
            [
                $enquiryType,
                $mahindraModel,
                (int)$quantity,
                $priority,
                $purchaseTimeframe,
                $trolley ? 1 : 0,
                $implements ? 1 : 0,
                $status,
                $id
            ]
        );
        
        echo json_encode([
            'success' => true,
            'message' => 'Enquiry updated successfully'
        ]);
    } catch (Exception $e) {
        error_log("Update enquiry error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update enquiry'
        ]);
    }
    exit;
}

// Route: DELETE /api/enquiries/:id
if ($method === 'DELETE' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    try {
        $id = (int)$pathParts[2];
        
        $db->query('DELETE FROM enquiries WHERE id = ?', [$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Enquiry deleted successfully'
        ]);
    } catch (Exception $e) {
        error_log("Delete enquiry error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to delete enquiry'
        ]);
    }
    exit;
}

    // Route: GET /api/enquiries/map-data - Get enquiries with customer location for map view
    if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'map-data') {
        try {
            $from = $_GET['from'] ?? null;
            $to = $_GET['to'] ?? null;
            $salesmanId = $_GET['salesman_id'] ?? null;

            $conditions = ['cl.latitude IS NOT NULL', 'cl.longitude IS NOT NULL'];
            $params = [];

            // Admin can see all enquiries, salesman sees only their own
            if ($userRole !== 'admin') {
                $conditions[] = 'e.created_by = ?';
                $params[] = $userId;
            } elseif (!empty($salesmanId)) {
                $conditions[] = 'e.created_by = ?';
                $params[] = (int)$salesmanId;
            }

            if (!empty($from)) {
                $conditions[] = 'DATE(e.created_at) >= ?';
                $params[] = $from;
            }
            if (!empty($to)) {
                $conditions[] = 'DATE(e.created_at) <= ?';
                $params[] = $to;
            }

            $query = 'SELECT e.id, e.enquiry_type, e.priority, e.status, e.quantity, e.created_at,
                     c.id as customer_id, c.first_name, c.middle_name, c.last_name, c.mobile,
                     cl.latitude, cl.longitude, cl.area, cl.city, cl.state, cl.full_address, cl.captured_at
                     FROM enquiries e
                     LEFT JOIN customers c ON e.customer_id = c.id
                     LEFT JOIN customer_locations cl ON c.id = cl.customer_id
                     WHERE ' . implode(' AND ', $conditions) . '
                     ORDER BY e.created_at DESC';

            $stmt = $db->query($query, $params);
            
            $enquiries = $stmt->fetchAll();
            
            echo json_encode([
                'success' => true,
                'data' => $enquiries
            ]);
        } catch (Exception $e) {
            error_log("Get enquiries map data error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Failed to fetch enquiries for map'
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


