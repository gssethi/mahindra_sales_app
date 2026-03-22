<?php
/**
 * Follow-up Routes
 * /api/follow-ups/*
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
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
$userRole = $user['role'] ?? 'salesman';

// Route: GET /api/follow-ups (get all follow-ups for current user)
if ($method === 'GET' && count($pathParts) === 2) {
    try {
        // Get only open enquiries (not won/lost) with pending follow-ups
        $query = 'SELECT f.*, 
                         e.priority, e.enquiry_type, e.mahindra_model, e.status as enquiry_status,
                         c.first_name, c.middle_name, c.last_name, c.mobile, c.address
                  FROM follow_ups f
                  INNER JOIN enquiries e ON f.enquiry_id = e.id
                  INNER JOIN customers c ON f.customer_id = c.id
                  WHERE f.assigned_to = ? 
                    AND e.status NOT IN ("won", "lost")
                    AND (f.closure_status IS NULL OR f.closure_status = "open" OR f.closure_status = "")
                  ORDER BY f.follow_up_date ASC, f.follow_up_time ASC';
        
        $stmt = $db->query($query, [$userId]);
        $followUps = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $followUps
        ]);
    } catch (Exception $e) {
        error_log("Get follow-ups error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch follow-ups'
        ]);
    }
    exit;
}

// Route: GET /api/follow-ups/enquiry/:id (get all follow-ups for a specific enquiry)
if ($method === 'GET' && count($pathParts) === 4 && $pathParts[2] === 'enquiry') {
    try {
        $enquiryId = isset($pathParts[3]) ? (int)$pathParts[3] : null;
        
        if (!$enquiryId) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Enquiry ID is required'
            ]);
            exit;
        }
        
        // Verify enquiry belongs to user (unless admin)
        $stmt = $db->query('SELECT created_by FROM enquiries WHERE id = ?', [$enquiryId]);
        $enquiry = $stmt->fetch();
        
        if (!$enquiry) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Enquiry not found'
            ]);
            exit;
        }
        
        if ($userRole !== 'admin' && (int)$enquiry['created_by'] !== $userId) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Access denied'
            ]);
            exit;
        }
        
        // Get all follow-ups for this enquiry (chronological order)
        try {
            $query = 'SELECT f.*, 
                             u.name as assigned_to_name
                      FROM follow_ups f
                      LEFT JOIN users u ON f.assigned_to = u.id
                      WHERE f.enquiry_id = ?
                      ORDER BY f.created_at ASC';
            
            $stmt = $db->query($query, [$enquiryId]);
            $followUps = $stmt->fetchAll();
        } catch (Exception $e) {
            // Fallback: if closure_status doesn't exist
            error_log("Get follow-ups by enquiry error: " . $e->getMessage());
            $followUps = [];
        }
        
        echo json_encode([
            'success' => true,
            'data' => $followUps
        ]);
    } catch (Exception $e) {
        error_log("Get follow-ups by enquiry error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch follow-ups'
        ]);
    }
    exit;
}

// Route: POST /api/follow-ups (create or update follow-up)
if ($method === 'POST' && count($pathParts) === 2) {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $enquiryId = $data['enquiry_id'] ?? null;
        $notes = $data['notes'] ?? '';
        $nextFollowUpDate = $data['next_follow_up_date'] ?? null;
        $nextFollowUpTime = $data['next_follow_up_time'] ?? '10:00:00';
        $closureStatus = $data['closure_status'] ?? null; // 'won' or 'lost'
        $closureReason = $data['closure_reason'] ?? null;
        
        // Validate required fields
        if (!$enquiryId) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Enquiry ID is required'
            ]);
            exit;
        }
        
        if (empty($notes)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Notes/conversation summary is required'
            ]);
            exit;
        }
        
        // Verify enquiry belongs to user (unless admin)
        $stmt = $db->query(
            'SELECT e.*, c.id as customer_id FROM enquiries e 
             INNER JOIN customers c ON e.customer_id = c.id 
             WHERE e.id = ?',
            [$enquiryId]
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
        
        if ($userRole !== 'admin' && (int)$enquiry['created_by'] !== $userId) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Access denied'
            ]);
            exit;
        }
        
        $customerId = (int)$enquiry['customer_id'];
        $db->beginTransaction();
        
        try {
        // If closing the enquiry (won/lost), validate closure reason only for Lost
        if ($closureStatus === 'won' || $closureStatus === 'lost') {
            if ($closureStatus === 'lost' && empty($closureReason)) {
                throw new Exception('Closure reason is required when closing an enquiry as Lost');
            }
                
                // Create follow-up with closure
                try {
                    $db->query(
                        'INSERT INTO follow_ups 
                         (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, 
                          status, closure_status, closure_reason, notes) 
                         VALUES (?, ?, ?, CURDATE(), CURTIME(), ?, ?, ?, ?)',
                        [
                            $enquiryId,
                            $customerId,
                            $userId,
                            'completed',
                            $closureStatus,
                            $closureStatus === 'lost' ? $closureReason : null,
                            $notes
                        ]
                    );
                } catch (Exception $e) {
                    // Fallback: without closure fields
                    if (strpos($e->getMessage(), 'closure_status') !== false || 
                        strpos($e->getMessage(), 'Unknown column') !== false) {
                        $db->query(
                            'INSERT INTO follow_ups 
                             (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, 
                              status, notes) 
                             VALUES (?, ?, ?, CURDATE(), CURTIME(), ?, ?)',
                            [
                                $enquiryId,
                                $customerId,
                                $userId,
                                'completed',
                                $closureStatus === 'lost' && !empty($closureReason)
                                    ? $notes . ' [Closure: ' . $closureStatus . ' - ' . $closureReason . ']'
                                    : $notes . ' [Closure: ' . $closureStatus . ']'
                            ]
                        );
                    } else {
                        throw $e;
                    }
                }
                
                // Update enquiry status
                $db->query(
                    'UPDATE enquiries SET status = ?, next_follow_up_date = NULL WHERE id = ?',
                    [$closureStatus, $enquiryId]
                );
                
            } else {
                // Continuing with next follow-up - next_follow_up_date is required
                if (empty($nextFollowUpDate)) {
                    throw new Exception('Next follow-up date is required for open enquiries');
                }
                
                // Create follow-up record
                try {
                    $db->query(
                        'INSERT INTO follow_ups 
                         (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, 
                          status, closure_status, notes) 
                         VALUES (?, ?, ?, CURDATE(), CURTIME(), ?, ?, ?)',
                        [
                            $enquiryId,
                            $customerId,
                            $userId,
                            'completed',
                            'open',
                            $notes
                        ]
                    );
                } catch (Exception $e) {
                    // Fallback: without closure_status
                    if (strpos($e->getMessage(), 'closure_status') !== false || 
                        strpos($e->getMessage(), 'Unknown column') !== false) {
                        $db->query(
                            'INSERT INTO follow_ups 
                             (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, 
                              status, notes) 
                             VALUES (?, ?, ?, CURDATE(), CURTIME(), ?, ?)',
                            [
                                $enquiryId,
                                $customerId,
                                $userId,
                                'completed',
                                $notes
                            ]
                        );
                    } else {
                        throw $e;
                    }
                }
                
                // Create next follow-up record
                try {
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
                            'Next follow-up'
                        ]
                    );
                } catch (Exception $e) {
                    // Fallback: without closure_status
                    if (strpos($e->getMessage(), 'closure_status') !== false || 
                        strpos($e->getMessage(), 'Unknown column') !== false) {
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
                                'Next follow-up'
                            ]
                        );
                    } else {
                        throw $e;
                    }
                }
                
                // Update enquiry with next_follow_up_date
                try {
                    $db->query(
                        'UPDATE enquiries SET next_follow_up_date = ?, status = "in_progress" WHERE id = ?',
                        [$nextFollowUpDate, $enquiryId]
                    );
                } catch (Exception $e) {
                    // Column might not exist, ignore
                    error_log("Could not update next_follow_up_date: " . $e->getMessage());
                    $db->query(
                        'UPDATE enquiries SET status = "in_progress" WHERE id = ?',
                        [$enquiryId]
                    );
                }
            }
            
            $db->commit();
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Follow-up created successfully'
            ]);
        } catch (Exception $e) {
            $db->rollback();
            throw $e;
        }
    } catch (Exception $e) {
        error_log("Create follow-up error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage() ?: 'Failed to create follow-up'
        ]);
    }
    exit;
}

// Route: GET /api/follow-ups/:id
if ($method === 'GET' && count($pathParts) === 3 && is_numeric($pathParts[2])) {
    try {
        $id = (int)$pathParts[2];
        
        $stmt = $db->query(
            'SELECT f.*, 
                    e.priority, e.enquiry_type, e.mahindra_model, e.status as enquiry_status,
                    c.first_name, c.middle_name, c.last_name, c.mobile,
                    u.name as assigned_to_name
             FROM follow_ups f
             INNER JOIN enquiries e ON f.enquiry_id = e.id
             INNER JOIN customers c ON f.customer_id = c.id
             LEFT JOIN users u ON f.assigned_to = u.id
             WHERE f.id = ?',
            [$id]
        );
        
        $followUp = $stmt->fetch();
        
        if (!$followUp) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Follow-up not found'
            ]);
            exit;
        }
        
        // Check access (unless admin)
        if ($userRole !== 'admin' && (int)$followUp['assigned_to'] !== $userId) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Access denied'
            ]);
            exit;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $followUp
        ]);
    } catch (Exception $e) {
        error_log("Get follow-up error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch follow-up'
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

