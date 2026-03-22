<?php
/**
 * Metrics Helper Functions
 * Updates sales metrics for a user
 */

require_once __DIR__ . '/../config/database.php';

/**
 * Update sales metrics for a user for the current month
 * This is called after creating customers or enquiries
 */
function updateSalesMetrics($userId) {
    try {
        $db = Database::getInstance();
        $currentMonth = (int)date('n'); // 1-12
        $currentYear = (int)date('Y');
        
        // Calculate actual counts from database
        $stmt = $db->query(
            'SELECT COUNT(*) as count FROM customers 
             WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?',
            [$userId, $currentMonth, $currentYear]
        );
        $newCustomersCount = (int)$stmt->fetch()['count'];
        
        $stmt = $db->query(
            'SELECT COUNT(*) as count FROM enquiries 
             WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?',
            [$userId, $currentMonth, $currentYear]
        );
        $enquiriesCount = (int)$stmt->fetch()['count'];
        
        $stmt = $db->query(
            'SELECT COALESCE(SUM(quantity), 0) as count FROM enquiries 
             WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ? 
             AND status = ?',
            [$userId, $currentMonth, $currentYear, 'completed']
        );
        $tractorsSoldCount = (int)$stmt->fetch()['count'];
        
        // Update or insert metrics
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
                    $newCustomersCount,
                    $enquiriesCount,
                    $tractorsSoldCount
                ]
            );
        } catch (Exception $e) {
            // If table doesn't exist or ON DUPLICATE KEY not supported, just log
            error_log("Error updating sales_metrics table: " . $e->getMessage());
        }
    } catch (Exception $e) {
        error_log("Error updating sales metrics: " . $e->getMessage());
        // Don't throw - metrics update failure shouldn't break the main operation
    }
}

