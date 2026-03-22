// ============================================
// Enquiry Routes
// ============================================

import express from 'express';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all enquiries
router.get('/', async (req, res) => {
  try {
    const [enquiries] = await db.query(
      `SELECT e.*, 
              c.first_name, c.middle_name, c.last_name, c.mobile,
              u.name as created_by_name
       FROM enquiries e
       LEFT JOIN customers c ON e.customer_id = c.id
       LEFT JOIN users u ON e.created_by = u.id
       ORDER BY e.created_at DESC`
    );

    res.json({
      success: true,
      data: enquiries
    });
  } catch (error) {
    console.error('Get enquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch enquiries'
    });
  }
});

// Get enquiries by user
router.get('/my-enquiries', async (req, res) => {
  try {
    const [enquiries] = await db.query(
      `SELECT e.*, 
              c.first_name, c.middle_name, c.last_name, c.mobile
       FROM enquiries e
       LEFT JOIN customers c ON e.customer_id = c.id
       WHERE e.created_by = ?
       ORDER BY e.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: enquiries
    });
  } catch (error) {
    console.error('Get my enquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch enquiries'
    });
  }
});

// Get enquiry by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [enquiries] = await db.query(
      `SELECT e.*, 
              c.*,
              u.name as created_by_name
       FROM enquiries e
       LEFT JOIN customers c ON e.customer_id = c.id
       LEFT JOIN users u ON e.created_by = u.id
       WHERE e.id = ?`,
      [id]
    );

    if (enquiries.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found'
      });
    }

    res.json({
      success: true,
      data: enquiries[0]
    });
  } catch (error) {
    console.error('Get enquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch enquiry'
    });
  }
});

// Create new enquiry
router.post('/', async (req, res) => {
  try {
    const {
      customer_id,
      enquiry_type,
      mahindra_model,
      quantity,
      priority,
      purchase_timeframe,
      trolley,
      implements: implementsValue,
      customer_data, // If creating new customer
      location
    } = req.body;

    // Validate required fields
    if (!enquiry_type || !priority) {
      return res.status(400).json({
        success: false,
        message: 'Enquiry type and priority are required'
      });
    }

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      let customerId = customer_id;

      // Create new customer if customer_data is provided
      if (customer_data && !customer_id) {
        const {
          first_name,
          middle_name,
          last_name,
          mobile,
          address
        } = customer_data;

        if (!first_name || !last_name || !mobile || !address) {
          throw new Error('Customer data incomplete');
        }

        // Check if mobile exists
        const [existing] = await connection.query(
          'SELECT id FROM customers WHERE mobile = ?',
          [mobile]
        );

        if (existing.length > 0) {
          customerId = existing[0].id;
        } else {
          // Create new customer
          const [customerResult] = await connection.query(
            `INSERT INTO customers 
             (first_name, middle_name, last_name, mobile, address, created_by) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [first_name, middle_name || null, last_name, mobile, address, req.user.id]
          );
          customerId = customerResult.insertId;

          // Add location if provided
          if (location && location.latitude && location.longitude) {
            await connection.query(
              `INSERT INTO customer_locations 
               (customer_id, latitude, longitude, area, city, state, full_address) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                customerId,
                location.latitude,
                location.longitude,
                location.area || null,
                location.city || null,
                location.state || null,
                location.full_address || null
              ]
            );
          }
        }
      }

      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      // Create enquiry
      const [result] = await connection.query(
        `INSERT INTO enquiries 
         (customer_id, enquiry_type, mahindra_model, quantity, priority, 
          purchase_timeframe, trolley, implements, created_by) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          customerId,
          enquiry_type,
          mahindra_model || null,
          quantity || 1,
          priority,
          purchase_timeframe || null,
          trolley || false,
          implementsValue || false,
          req.user.id
        ]
      );

      await connection.commit();
      connection.release();

      // Update sales metrics for the user
      const { updateSalesMetrics } = await import('../utils/metrics.js');
      await updateSalesMetrics(req.user.id);

      res.status(201).json({
        success: true,
        message: 'Enquiry created successfully',
        data: { id: result.insertId }
      });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Create enquiry error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create enquiry'
    });
  }
});

// Update enquiry
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      enquiry_type,
      mahindra_model,
      quantity,
      priority,
      purchase_timeframe,
      trolley,
      implements: implementsValue,
      status
    } = req.body;

    await db.query(
      `UPDATE enquiries 
       SET enquiry_type = ?, mahindra_model = ?, quantity = ?, priority = ?, 
           purchase_timeframe = ?, trolley = ?, implements = ?, status = ? 
       WHERE id = ?`,
      [
        enquiry_type,
        mahindra_model || null,
        quantity,
        priority,
        purchase_timeframe || null,
        trolley || false,
        implementsValue || false,
        status || 'pending',
        id
      ]
    );

    res.json({
      success: true,
      message: 'Enquiry updated successfully'
    });
  } catch (error) {
    console.error('Update enquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update enquiry'
    });
  }
});

// Delete enquiry
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM enquiries WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Enquiry deleted successfully'
    });
  } catch (error) {
    console.error('Delete enquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete enquiry'
    });
  }
});

export default router;

