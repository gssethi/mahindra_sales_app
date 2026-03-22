// ============================================
// Authentication Middleware
// ============================================

import jwt from 'jsonwebtoken';
import db from '../config/database.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authentication required.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Get user from database
    const [users] = await db.query(
      'SELECT id, username, name, role, disabled FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (users.length === 0 || users[0].disabled) {
      return res.status(401).json({
        success: false,
        message: 'User not found or account disabled.'
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.'
    });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required.'
    });
  }
  next();
};

