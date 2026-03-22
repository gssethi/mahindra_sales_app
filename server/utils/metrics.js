// ============================================
// Metrics Helper Functions
// ============================================

import db from '../config/database.js';

/**
 * Update sales metrics for a user for the current month
 * This is called after creating customers or enquiries
 */
export const updateSalesMetrics = async (userId) => {
  try {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Calculate actual counts from database
    const [newCustomersCount] = await db.query(
      `SELECT COUNT(*) as count FROM customers 
       WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?`,
      [userId, currentMonth, currentYear]
    );

    const [enquiriesCount] = await db.query(
      `SELECT COUNT(*) as count FROM enquiries 
       WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?`,
      [userId, currentMonth, currentYear]
    );

    const [tractorsSoldCount] = await db.query(
      `SELECT COALESCE(SUM(quantity), 0) as count FROM enquiries 
       WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ? 
       AND status = 'completed'`,
      [userId, currentMonth, currentYear]
    );

    // Update or insert metrics
    await db.query(
      `INSERT INTO sales_metrics (user_id, month, year, new_customers, enquiries, tractors_sold)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
       new_customers = VALUES(new_customers),
       enquiries = VALUES(enquiries),
       tractors_sold = VALUES(tractors_sold)`,
      [
        userId,
        currentMonth,
        currentYear,
        parseInt(newCustomersCount[0].count) || 0,
        parseInt(enquiriesCount[0].count) || 0,
        parseInt(tractorsSoldCount[0].count) || 0
      ]
    );
  } catch (error) {
    console.error('Error updating sales metrics:', error);
    // Don't throw - metrics update failure shouldn't break the main operation
  }
};

