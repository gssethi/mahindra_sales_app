<?php
/**
 * Upload Routes
 * /api/upload/*
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../middleware/cors.php';

header('Content-Type: application/json');

// Authenticate user
$user = authenticate();

$method = $_SERVER['REQUEST_METHOD'];
$path = $_SERVER['REQUEST_URI'] ?? '';
$pathParts = array_filter(explode('/', trim(parse_url($path, PHP_URL_PATH), '/')));
$pathParts = array_values($pathParts);

// Route: GET /api/upload/test
if ($method === 'GET' && count($pathParts) === 3 && $pathParts[2] === 'test') {
    echo json_encode([
        'success' => true,
        'message' => 'Upload route is working!'
    ]);
    exit;
}

// Route: POST /api/upload/tractor-photos
if ($method === 'POST' && count($pathParts) === 3 && $pathParts[2] === 'tractor-photos') {
    try {
        // Log request info for debugging
        error_log("Upload request received. Method: $method, POST data keys: " . implode(', ', array_keys($_POST)));
        error_log("FILES keys: " . implode(', ', array_keys($_FILES)));
        error_log("Content-Type: " . ($_SERVER['CONTENT_TYPE'] ?? 'not set'));
        error_log("Content-Length: " . ($_SERVER['CONTENT_LENGTH'] ?? 'not set'));
        
        // Check if files were uploaded
        if (!isset($_FILES['photos'])) {
            error_log("No _FILES['photos'] found");
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'No files uploaded. Make sure to select files.',
                'debug' => [
                    'files_keys' => array_keys($_FILES),
                    'post_keys' => array_keys($_POST),
                    'content_type' => $_SERVER['CONTENT_TYPE'] ?? 'not set'
                ]
            ]);
            exit;
        }
        
        $files = $_FILES['photos'];
        
        // Check if files array is empty or has no valid files
        $hasFiles = false;
        if (is_array($files['name'])) {
            $hasFiles = !empty(array_filter($files['name']));
        } else {
            $hasFiles = !empty($files['name']);
        }
        
        if (!$hasFiles) {
            error_log("Files array is empty");
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'No files selected for upload'
            ]);
            exit;
        }
        
        $fileUrls = [];
        $uploadErrors = [];
        
        // Handle multiple files (array) or single file
        $fileCount = is_array($files['name']) ? count($files['name']) : 1;
        
        for ($i = 0; $i < $fileCount; $i++) {
            $fileName = is_array($files['name']) ? $files['name'][$i] : $files['name'];
            $fileTmp = is_array($files['tmp_name']) ? $files['tmp_name'][$i] : $files['tmp_name'];
            $fileSize = is_array($files['size']) ? $files['size'][$i] : $files['size'];
            $fileError = is_array($files['error']) ? $files['error'][$i] : $files['error'];
            $fileType = is_array($files['type']) ? $files['type'][$i] : $files['type'];
            
            // Check for upload errors
            if ($fileError !== UPLOAD_ERR_OK) {
                $errorMessages = [
                    UPLOAD_ERR_INI_SIZE => "File exceeds upload_max_filesize directive in php.ini",
                    UPLOAD_ERR_FORM_SIZE => "File exceeds MAX_FILE_SIZE directive in HTML form",
                    UPLOAD_ERR_PARTIAL => "File was only partially uploaded",
                    UPLOAD_ERR_NO_FILE => "No file was uploaded",
                    UPLOAD_ERR_NO_TMP_DIR => "Missing temporary folder",
                    UPLOAD_ERR_CANT_WRITE => "Failed to write file to disk",
                    UPLOAD_ERR_EXTENSION => "File upload stopped by PHP extension"
                ];
                $errorMsg = $errorMessages[$fileError] ?? "Unknown upload error (code: {$fileError})";
                error_log("Upload error for file {$fileName}: {$errorMsg} (code: {$fileError})");
                $uploadErrors[] = "File {$fileName}: {$errorMsg}";
                continue;
            }
            
            // Validate file size
            if ($fileSize > MAX_FILE_SIZE) {
                error_log("File {$fileName} too large: {$fileSize} bytes (max: " . MAX_FILE_SIZE . ")");
                $uploadErrors[] = "File {$fileName}: File size (" . round($fileSize / 1024 / 1024, 2) . "MB) exceeds maximum allowed size (" . (MAX_FILE_SIZE / 1024 / 1024) . "MB)";
                continue;
            }
            
            // Validate file type (be more lenient for mobile cameras which might send different MIME types)
            $allowedMimes = ALLOWED_FILE_TYPES;
            $allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
            
            // Check extension first (more reliable for mobile)
            $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
            if (!in_array($ext, $allowedExts)) {
                error_log("File {$fileName} has invalid extension: {$ext}");
                $uploadErrors[] = "File {$fileName}: Invalid file extension. Allowed: " . implode(', ', $allowedExts);
                continue;
            }
            
            // Check MIME type (but be lenient - some browsers/cameras send different MIME types)
            if (!empty($fileType) && !in_array($fileType, $allowedMimes)) {
                // Try to detect MIME from extension as fallback
                $extensionMimeMap = [
                    'jpg' => 'image/jpeg',
                    'jpeg' => 'image/jpeg',
                    'png' => 'image/png',
                    'gif' => 'image/gif',
                    'webp' => 'image/webp'
                ];
                $expectedMime = $extensionMimeMap[$ext] ?? null;
                
                if (!$expectedMime || $fileType !== $expectedMime) {
                    error_log("File {$fileName} MIME type mismatch: {$fileType} (expected for .{$ext}: " . ($expectedMime ?? 'unknown') . ")");
                    // Accept it anyway if extension is valid (some mobile browsers send incorrect MIME)
                    // $uploadErrors[] = "File {$fileName}: Invalid file type ({$fileType}). Allowed: " . implode(', ', $allowedMimes);
                    // continue;
                }
            }
            
            // Generate unique filename (ensure .jpg extension for camera captures)
            if (empty($ext)) {
                $ext = 'jpg'; // Default to jpg for camera captures
            }
            $uniqueName = 'tractor-' . time() . '-' . mt_rand(100000000, 999999999) . '.' . $ext;
            $destination = UPLOAD_DIR . $uniqueName;
            
            // Ensure upload directory exists and is writable
            if (!file_exists(UPLOAD_DIR)) {
                if (!mkdir(UPLOAD_DIR, 0755, true)) {
                    error_log("Failed to create upload directory: " . UPLOAD_DIR);
                    $uploadErrors[] = "File {$fileName}: Failed to create upload directory";
                    continue;
                }
            }
            
            if (!is_writable(UPLOAD_DIR)) {
                error_log("Upload directory is not writable: " . UPLOAD_DIR);
                $uploadErrors[] = "File {$fileName}: Upload directory is not writable";
                continue;
            }
            
            // Verify temp file exists and is readable
            if (!file_exists($fileTmp) || !is_uploaded_file($fileTmp)) {
                error_log("Temp file does not exist or is not uploaded: {$fileTmp}");
                $uploadErrors[] = "File {$fileName}: Upload verification failed";
                continue;
            }
            
            // Move uploaded file
            if (move_uploaded_file($fileTmp, $destination)) {
                // Verify file was moved successfully
                if (file_exists($destination)) {
                    $fileUrl = '/api/uploads/tractors/' . $uniqueName;
                    $fileUrls[] = $fileUrl;
                    error_log("Photo uploaded successfully: {$fileName} ({$fileSize} bytes) -> {$uniqueName}");
                } else {
                    error_log("File move appeared to succeed but destination doesn't exist: {$destination}");
                    $uploadErrors[] = "File {$fileName}: Upload failed - file not saved";
                }
            } else {
                error_log("move_uploaded_file failed for: {$fileTmp} -> {$destination}");
                $uploadErrors[] = "File {$fileName}: Failed to save uploaded file. Check server permissions.";
            }
            
            // If single file (not array), break after first iteration
            if (!is_array($files['name'])) {
                break;
            }
        }
        
        if (empty($fileUrls) && !empty($uploadErrors)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Failed to upload files',
                'errors' => $uploadErrors
            ]);
            exit;
        }
        
        if (!empty($uploadErrors)) {
            // Some files succeeded, some failed
            echo json_encode([
                'success' => true,
                'message' => 'Some files uploaded successfully',
                'data' => ['urls' => $fileUrls],
                'warnings' => $uploadErrors
            ]);
        } else {
            echo json_encode([
                'success' => true,
                'message' => 'Photos uploaded successfully',
                'data' => ['urls' => $fileUrls]
            ]);
        }
    } catch (Exception $e) {
        error_log("Upload error: " . $e->getMessage());
        error_log("Error stack: " . $e->getTraceAsString());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage() ?: 'Failed to upload photos'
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

