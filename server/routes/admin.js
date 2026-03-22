// ============================================
// Admin Routes
// ============================================

import express from 'express';
import bcrypt from 'bcrypt';
import db from '../config/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// Get all users
router.get('/users', async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, username, name, role, disabled, first_login, temporary_password, created_at FROM users ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

// Create new user
router.post('/users', async (req, res) => {
  try {
    const { username, password, name, role } = req.body;

    if (!username || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Username, password, and name are required'
      });
    }

    // Check if username exists
    const [existing] = await db.query(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Username already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      `INSERT INTO users (username, password, name, role, first_login, temporary_password) 
       VALUES (?, ?, ?, ?, TRUE, TRUE)`,
      [username, hashedPassword, name, role || 'salesman']
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: result.insertId,
        username,
        name,
        role: role || 'salesman',
        temporaryPassword: password
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
});

// Reset user password
router.post('/users/:id/reset-password', async (req, res) => {
  try {
    const { id } = req.params;

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8).toUpperCase();

    // Hash password
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    await db.query(
      'UPDATE users SET password = ?, first_login = TRUE, temporary_password = TRUE WHERE id = ?',
      [hashedPassword, id]
    );

    res.json({
      success: true,
      message: 'Password reset successfully',
      data: {
        temporaryPassword: tempPassword
      }
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password'
    });
  }
});

// Toggle user disabled status
router.put('/users/:id/toggle-disable', async (req, res) => {
  try {
    const { id } = req.params;

    // Get current status
    const [users] = await db.query('SELECT disabled FROM users WHERE id = ?', [id]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const newStatus = !users[0].disabled;

    await db.query('UPDATE users SET disabled = ? WHERE id = ?', [newStatus, id]);

    res.json({
      success: true,
      message: `User ${newStatus ? 'disabled' : 'enabled'} successfully`,
      data: { disabled: newStatus }
    });
  } catch (error) {
    console.error('Toggle disable error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
});

// Get statistics
router.get('/stats', async (req, res) => {
  try {
    const [customerCount] = await db.query('SELECT COUNT(*) as count FROM customers');
    const [enquiryCount] = await db.query('SELECT COUNT(*) as count FROM enquiries');
    const [userCount] = await db.query('SELECT COUNT(*) as count FROM users');
    const [activeUserCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE disabled = FALSE');

    res.json({
      success: true,
      data: {
        totalCustomers: customerCount[0].count,
        totalEnquiries: enquiryCount[0].count,
        totalUsers: userCount[0].count,
        activeUsers: activeUserCount[0].count
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

export default router;

