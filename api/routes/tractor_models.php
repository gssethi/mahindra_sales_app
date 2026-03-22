<?php
/**
 * Tractor Models Routes
 * /api/tractor-models/* or /api/tractor_models/*
 * Note: These routes don't require authentication as they're just reference data
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/cors.php';

header('Content-Type: application/json');

$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = array_filter(explode('/', trim(parse_url($path, PHP_URL_PATH), '/')));
$pathParts = array_values($pathParts);

// Route: GET /api/tractor-models/brands
if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'brands') {
    try {
        // Check if is_active column exists, otherwise use all records
        $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'is_active'");
        $hasIsActive = $stmt->rowCount() > 0;
        
        if ($hasIsActive) {
            $stmt = $db->query(
                'SELECT DISTINCT brand FROM tractor_models WHERE is_active = 1 ORDER BY brand ASC'
            );
        } else {
            $stmt = $db->query('SELECT DISTINCT brand FROM tractor_models ORDER BY brand ASC');
        }
        
        $brands = $stmt->fetchAll();
        $brandList = array_column($brands, 'brand');
        
        echo json_encode([
            'success' => true,
            'data' => $brandList
        ]);
    } catch (Exception $e) {
        error_log("Get brands error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch brands'
        ]);
    }
    exit;
}

// Route: GET /api/tractor-models/brand/:brand
if ($method === 'GET' && count($pathParts) === 4 && $pathParts[2] === 'brand' && !empty($pathParts[3])) {
    try {
        $brand = urldecode($pathParts[3]);
        
        // Check if columns exist (model_name, series, hp_range) vs just (brand, model)
        $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'model_name'");
        $hasModelName = $stmt->rowCount() > 0;
        
        if ($hasModelName) {
            // New schema with model_name, series, hp_range
            $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'is_active'");
            $hasIsActive = $stmt->rowCount() > 0;
            
            $query = 'SELECT model_name, series, hp_range 
                     FROM tractor_models 
                     WHERE brand = ?';
            if ($hasIsActive) {
                $query .= ' AND is_active = 1';
            }
            $query .= ' ORDER BY series, model_name ASC';
            
            $stmt = $db->query($query, [$brand]);
            $models = $stmt->fetchAll();
            
            $modelList = array_column($models, 'model_name');
            
            echo json_encode([
                'success' => true,
                'data' => $modelList,
                'modelsWithDetails' => $models
            ]);
        } else {
            // Old schema with just brand and model
            $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'is_active'");
            $hasIsActive = $stmt->rowCount() > 0;
            
            $query = 'SELECT model FROM tractor_models WHERE brand = ?';
            if ($hasIsActive) {
                $query .= ' AND is_active = 1';
            }
            $query .= ' ORDER BY model ASC';
            
            $stmt = $db->query($query, [$brand]);
            $models = $stmt->fetchAll();
            
            $modelList = array_column($models, 'model');
            
            echo json_encode([
                'success' => true,
                'data' => $modelList
            ]);
        }
    } catch (Exception $e) {
        error_log("Get models error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch models'
        ]);
    }
    exit;
}

// Route: GET /api/tractor-models/models
if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'models') {
    try {
        // Check if columns exist
        $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'model_name'");
        $hasModelName = $stmt->rowCount() > 0;
        
        if ($hasModelName) {
            $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'is_active'");
            $hasIsActive = $stmt->rowCount() > 0;
            
            $query = 'SELECT brand, model_name, series, hp_range 
                     FROM tractor_models';
            if ($hasIsActive) {
                $query .= ' WHERE is_active = 1';
            }
            $query .= ' ORDER BY brand, series, model_name ASC';
            
            $stmt = $db->query($query);
        } else {
            $stmt = $db->getConnection()->query("SHOW COLUMNS FROM tractor_models LIKE 'is_active'");
            $hasIsActive = $stmt->rowCount() > 0;
            
            $query = 'SELECT brand, model FROM tractor_models';
            if ($hasIsActive) {
                $query .= ' WHERE is_active = 1';
            }
            $query .= ' ORDER BY brand, model ASC';
            
            $stmt = $db->query($query);
        }
        
        $models = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'data' => $models
        ]);
    } catch (Exception $e) {
        error_log("Get all models error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to fetch models'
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

