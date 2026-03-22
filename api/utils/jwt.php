<?php
/**
 * JWT Helper Functions
 * Requires firebase/php-jwt package via Composer
 */

require_once __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../config/config.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

/**
 * Generate JWT token
 */
if (!function_exists('generateToken')) {
    function generateToken($payload) {
        $payload['iat'] = time();
        $payload['exp'] = time() + JWT_EXPIRATION;
        
        return JWT::encode($payload, JWT_SECRET, JWT_ALGORITHM);
    }
}

/**
 * Verify and decode JWT token
 */
if (!function_exists('verifyToken')) {
    function verifyToken($token) {
        try {
            $decoded = JWT::decode($token, new Key(JWT_SECRET, JWT_ALGORITHM));
            return (array) $decoded;
        } catch (Exception $e) {
            error_log("JWT verification error: " . $e->getMessage());
            return null;
        }
    }
}

/**
 * Get token from Authorization header
 */
if (!function_exists('getTokenFromHeader')) {
    function getTokenFromHeader() {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? null;
        
        if ($authHeader && preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            return $matches[1];
        }
        
        return null;
    }
}

