<?php
/**
 * Customer Routes
 * /api/customers/*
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

    // Route: GET /api/customers
    if ($method === 'GET' && count($pathParts) === 2) {
        try {
            // Admin can see all customers, salesman sees only their own
            // Get latest location for each customer using subquery
            if ($userRole === 'admin') {
                $stmt = $db->query(
                    'SELECT c.*, u.name as created_by_name,
                     cl.latitude, cl.longitude, cl.area, cl.city, cl.state, cl.full_address
                     FROM customers c 
                     LEFT JOIN users u ON c.created_by = u.id
                     LEFT JOIN (
                       SELECT cl1.customer_id, cl1.latitude, cl1.longitude, cl1.area, cl1.city, cl1.state, cl1.full_address
                       FROM customer_locations cl1
                       INNER JOIN (
                         SELECT customer_id, MAX(captured_at) as max_captured_at
                         FROM customer_locations
                         GROUP BY customer_id
                       ) cl2 ON cl1.customer_id = cl2.customer_id AND cl1.captured_at = cl2.max_captured_at
                     ) cl ON c.id = cl.customer_id
                     ORDER BY c.created_at DESC'
                );
            } else {
                $stmt = $db->query(
                    'SELECT c.*, u.name as created_by_name,
                     cl.latitude, cl.longitude, cl.area, cl.city, cl.state, cl.full_address
                     FROM customers c 
                     LEFT JOIN users u ON c.created_by = u.id
                     LEFT JOIN (
                       SELECT cl1.customer_id, cl1.latitude, cl1.longitude, cl1.area, cl1.city, cl1.state, cl1.full_address
                       FROM customer_locations cl1
                       INNER JOIN (
                         SELECT customer_id, MAX(captured_at) as max_captured_at
                         FROM customer_locations
                         GROUP BY customer_id
                       ) cl2 ON cl1.customer_id = cl2.customer_id AND cl1.captured_at = cl2.max_captured_at
                     ) cl ON c.id = cl.customer_id
                     WHERE c.created_by = ? 
                     ORDER BY c.created_at DESC',
                    [$userId]
                );
            }
            
            $customers = $stmt->fetchAll();
            
            echo json_encode([
                'success' => true,
                'data' => $customers
            ]);
        } catch (Exception $e) {
            // Fallback to simpler query if subquery join fails
            error_log("Get customers with location error: " . $e->getMessage());
            try {
                if ($userRole === 'admin') {
                    $stmt = $db->query(
                        'SELECT c.*, u.name as created_by_name
                         FROM customers c 
                         LEFT JOIN users u ON c.created_by = u.id 
                         ORDER BY c.created_at DESC'
                    );
                } else {
                    $stmt = $db->query(
                        'SELECT c.*, u.name as created_by_name
                         FROM customers c 
                         LEFT JOIN users u ON c.created_by = u.id 
                         WHERE c.created_by = ? 
                         ORDER BY c.created_at DESC',
                        [$userId]
                    );
                }
                
                $customers = $stmt->fetchAll();
                
                // Fetch locations separately and attach to customers
                foreach ($customers as &$customer) {
                    $locStmt = $db->query(
                        'SELECT latitude, longitude, area, city, state, full_address
                         FROM customer_locations 
                         WHERE customer_id = ? 
                         ORDER BY captured_at DESC 
                         LIMIT 1',
                        [$customer['id']]
                    );
                    $location = $locStmt->fetch();
                    if ($location) {
                        $customer['latitude'] = $location['latitude'];
                        $customer['longitude'] = $location['longitude'];
                        $customer['area'] = $location['area'];
                        $customer['city'] = $location['city'];
                        $customer['state'] = $location['state'];
                        $customer['full_address'] = $location['full_address'];
                    }
                }
                unset($customer);
                
                echo json_encode([
                    'success' => true,
                    'data' => $customers
                ]);
            } catch (Exception $e2) {
                error_log("Get customers error (fallback): " . $e2->getMessage());
                http_response_code(500);
                echo json_encode([
                    'success' => false,
                    'message' => 'Failed to fetch customers'
                ]);
            }
        }
        exit;
    }

// Route: GET /api/customers/:id (must come before check-mobile to avoid conflicts)
if ($method === 'GET' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    try {
        $id = (int)$pathParts[2];
        
        // Check if user has permission (admin or owner)
        $stmt = $db->query(
            'SELECT c.*, u.name as created_by_name FROM customers c 
             LEFT JOIN users u ON c.created_by = u.id 
             WHERE c.id = ?',
            [$id]
        );
        $customer = $stmt->fetch();
        
        if (!$customer) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Customer not found'
            ]);
            exit;
        }
        
        // Check permission
        if ($userRole !== 'admin' && (int)$customer['created_by'] !== $userId) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Access denied'
            ]);
            exit;
        }
        
        // Get customer locations
        $stmt = $db->query(
            'SELECT * FROM customer_locations WHERE customer_id = ? ORDER BY captured_at DESC',
            [$id]
        );
        $locations = $stmt->fetchAll();
        
        // Get customer tractors
        $stmt = $db->query(
            'SELECT * FROM tractors WHERE customer_id = ? ORDER BY created_at DESC',
            [$id]
        );
        $tractors = $stmt->fetchAll();
        
        // Get photos for each tractor
        $tractorsWithPhotos = [];
        foreach ($tractors as $tractor) {
            $stmt = $db->query(
                'SELECT * FROM tractor_photos WHERE tractor_id = ? ORDER BY photo_order ASC',
                [(int)$tractor['id']]
            );
            $photos = $stmt->fetchAll();
            
            // Normalize photo URLs to always use /api/uploads/tractors/ format
            foreach ($photos as &$photo) {
                $photoUrl = $photo['photo_url'];
                // If URL doesn't start with /api/, normalize it
                if (strpos($photoUrl, '/api/') !== 0) {
                    // Remove leading slash if present, then add /api/uploads/tractors/
                    $photoUrl = ltrim($photoUrl, '/');
                    if (strpos($photoUrl, 'uploads/tractors/') === 0) {
                        $photoUrl = '/api/' . $photoUrl;
                    } else if (strpos($photoUrl, 'tractors/') === 0) {
                        $photoUrl = '/api/uploads/' . $photoUrl;
                    } else {
                        $photoUrl = '/api/uploads/tractors/' . $photoUrl;
                    }
                    $photo['photo_url'] = $photoUrl;
                }
            }
            unset($photo); // Break reference
            
            $tractor['photos'] = $photos ?: [];
            $tractorsWithPhotos[] = $tractor;
        }
        
        echo json_encode([
            'success' => true,
            'data' => array_merge($customer, [
                'locations' => $locations,
                'tractors' => $tractorsWithPhotos
            ])
        ]);
    } catch (Exception $e) {
        error_log("Get customer error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch customer'
        ]);
    }
    exit;
}

// Route: POST /api/customers
if ($method === 'POST' && count($pathParts) === 2) {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $firstName = $data['first_name'] ?? '';
        $middleName = $data['middle_name'] ?? null;
        $lastName = $data['last_name'] ?? '';
        $mobile = $data['mobile'] ?? '';
        $address = $data['address'] ?? '';
        $location = $data['location'] ?? null;
        $tractors = $data['tractors'] ?? [];
        
        // Validate required fields
        if (empty($firstName) || empty($lastName) || empty($mobile) || empty($address)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'First name, last name, mobile, and address are required'
            ]);
            exit;
        }
        
        // Check if mobile already exists
        $stmt = $db->query('SELECT id FROM customers WHERE mobile = ?', [$mobile]);
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Customer with this mobile number already exists'
            ]);
            exit;
        }
        
        // Start transaction
        $db->beginTransaction();
        
        try {
            // Insert customer
            $db->query(
                'INSERT INTO customers (first_name, middle_name, last_name, mobile, address, created_by) 
                 VALUES (?, ?, ?, ?, ?, ?)',
                [$firstName, $middleName, $lastName, $mobile, $address, $userId]
            );
            
            $customerId = $db->lastInsertId();
            
            // Insert location if provided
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
            
            // Insert tractors if provided
            if (is_array($tractors) && !empty($tractors)) {
                foreach ($tractors as $tractor) {
                    if (!empty($tractor['brand']) && !empty($tractor['model']) && !empty($tractor['purpose_for_use'])) {
                        $db->query(
                            'INSERT INTO tractors 
                             (customer_id, brand, model, purpose_for_use, purchased_from, purchase_price, notes) 
                             VALUES (?, ?, ?, ?, ?, ?, ?)',
                            [
                                $customerId,
                                $tractor['brand'],
                                $tractor['model'],
                                $tractor['purpose_for_use'],
                                $tractor['purchased_from'] ?? null,
                                $tractor['purchase_price'] ?? null,
                                $tractor['notes'] ?? null
                            ]
                        );
                        
                        $tractorId = $db->lastInsertId();
                        
                        // Insert tractor photos if provided
                        if (isset($tractor['photos']) && is_array($tractor['photos']) && !empty($tractor['photos'])) {
                            foreach ($tractor['photos'] as $index => $photoUrl) {
                                if (!empty($photoUrl)) {
                                    $db->query(
                                        'INSERT INTO tractor_photos (tractor_id, photo_url, photo_order) 
                                         VALUES (?, ?, ?)',
                                        [$tractorId, $photoUrl, $index]
                                    );
                                }
                            }
                        }
                    }
                }
            }
            
            $db->commit();
            
            // Update sales metrics
            updateSalesMetrics($userId);
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Customer created successfully',
                'data' => ['id' => $customerId]
            ]);
        } catch (Exception $e) {
            $db->rollback();
            throw $e;
        }
    } catch (Exception $e) {
        error_log("Create customer error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to create customer'
        ]);
    }
    exit;
}

// Route: GET /api/customers/check-mobile/:mobile
if ($method === 'GET' && count($pathParts) === 4 && $pathParts[2] === 'check-mobile') {
    try {
        $mobile = $pathParts[3];
        
        $stmt = $db->query(
            'SELECT id, first_name, middle_name, last_name, mobile, address FROM customers WHERE mobile = ?',
            [$mobile]
        );
        
        $customer = $stmt->fetch();
        
        if ($customer) {
            echo json_encode([
                'success' => true,
                'exists' => true,
                'customer' => $customer
            ]);
        } else {
            echo json_encode([
                'success' => true,
                'exists' => false
            ]);
        }
    } catch (Exception $e) {
        error_log("Check mobile error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to check mobile number'
        ]);
    }
    exit;
}

// Route: PUT /api/customers/:id
if ($method === 'PUT' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    try {
        $id = (int)$pathParts[2];
        $data = json_decode(file_get_contents('php://input'), true);
        
        $firstName = $data['first_name'] ?? '';
        $middleName = $data['middle_name'] ?? null;
        $lastName = $data['last_name'] ?? '';
        $mobile = $data['mobile'] ?? '';
        $address = $data['address'] ?? '';
        
        $db->query(
            'UPDATE customers 
             SET first_name = ?, middle_name = ?, last_name = ?, mobile = ?, address = ? 
             WHERE id = ?',
            [$firstName, $middleName, $lastName, $mobile, $address, $id]
        );
        
        echo json_encode([
            'success' => true,
            'message' => 'Customer updated successfully'
        ]);
    } catch (Exception $e) {
        error_log("Update customer error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update customer'
        ]);
    }
    exit;
}

    // Route: GET /api/customers/map-data - Get customers with location for map view
    if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'map-data') {
        try {
            $from = $_GET['from'] ?? null;
            $to = $_GET['to'] ?? null;
            $salesmanId = $_GET['salesman_id'] ?? null;

            $conditions = ['cl.latitude IS NOT NULL', 'cl.longitude IS NOT NULL'];
            $params = [];

            // Admin can see all customers, salesman sees only their own
            if ($userRole !== 'admin') {
                $conditions[] = 'c.created_by = ?';
                $params[] = $userId;
            } elseif (!empty($salesmanId)) {
                $conditions[] = 'c.created_by = ?';
                $params[] = (int)$salesmanId;
            }

            if (!empty($from)) {
                $conditions[] = 'DATE(c.created_at) >= ?';
                $params[] = $from;
            }
            if (!empty($to)) {
                $conditions[] = 'DATE(c.created_at) <= ?';
                $params[] = $to;
            }

            $query = 'SELECT c.id, c.first_name, c.middle_name, c.last_name, c.mobile, c.address,
                     cl.latitude, cl.longitude, cl.area, cl.city, cl.state, cl.full_address, cl.captured_at
                     FROM customers c
                     LEFT JOIN customer_locations cl ON c.id = cl.customer_id
                     WHERE ' . implode(' AND ', $conditions) . '
                     ORDER BY cl.captured_at DESC';

            $stmt = $db->query($query, $params);
            
            $customers = $stmt->fetchAll();
            
            echo json_encode([
                'success' => true,
                'data' => $customers
            ]);
        } catch (Exception $e) {
            error_log("Get customers map data error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Failed to fetch customers for map'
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

