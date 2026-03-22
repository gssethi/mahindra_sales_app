// ============================================
// Dashboard Routes
// ============================================

import express from 'express';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get dashboard data for current user
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    console.log('Dashboard request for user:', userId, 'Month:', currentMonth, 'Year:', currentYear);

    // Always calculate metrics from actual data (real-time)
    const [newCustomersCount] = await db.query(
      `SELECT COUNT(*) as count FROM customers 
       WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?`,
      [userId, currentMonth, currentYear]
    );
    
    console.log('New customers count result:', newCustomersCount);

    const [enquiriesCount] = await db.query(
      `SELECT COUNT(*) as count FROM enquiries 
       WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ?`,
      [userId, currentMonth, currentYear]
    );

    // Calculate tractors sold (from enquiries with status 'completed' or similar)
    const [tractorsSoldCount] = await db.query(
      `SELECT COALESCE(SUM(quantity), 0) as count FROM enquiries 
       WHERE created_by = ? AND MONTH(created_at) = ? AND YEAR(created_at) = ? 
       AND status = 'completed'`,
      [userId, currentMonth, currentYear]
    );

    const monthlyMetrics = {
      new_customers: parseInt(newCustomersCount[0].count) || 0,
      enquiries: parseInt(enquiriesCount[0].count) || 0,
      tractors_sold: parseInt(tractorsSoldCount[0].count) || 0
    };
    
    console.log('Monthly metrics calculated:', monthlyMetrics);

    // Update sales_metrics table for caching (optional, but useful for reporting)
    await db.query(
      `INSERT INTO sales_metrics (user_id, month, year, new_customers, enquiries, tractors_sold)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
       new_customers = VALUES(new_customers),
       enquiries = VALUES(enquiries),
       tractors_sold = VALUES(tractors_sold)`,
      [userId, currentMonth, currentYear, monthlyMetrics.new_customers, monthlyMetrics.enquiries, monthlyMetrics.tractors_sold]
    );

    // Get follow-ups for today
    const today = new Date().toISOString().split('T')[0];
    const [followUps] = await db.query(
      `SELECT f.*, 
              c.first_name, c.middle_name, c.last_name, c.mobile,
              e.enquiry_type, e.priority
       FROM follow_ups f
       LEFT JOIN customers c ON f.customer_id = c.id
       LEFT JOIN enquiries e ON f.enquiry_id = e.id
       WHERE f.assigned_to = ? AND f.follow_up_date = ? AND f.status = 'pending'
       ORDER BY f.follow_up_time ASC`,
      [userId, today]
    );

    // Get recent enquiries
    const [recentEnquiries] = await db.query(
      `SELECT e.*, 
              c.first_name, c.middle_name, c.last_name, c.mobile
       FROM enquiries e
       LEFT JOIN customers c ON e.customer_id = c.id
       WHERE e.created_by = ?
       ORDER BY e.created_at DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        monthlyMetrics,
        followUpsToday: followUps,
        recentEnquiries
      }
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data'
    });
  }
});

export default router;

