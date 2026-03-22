// ============================================
// Customer Routes
// ============================================

import express from 'express';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all customers
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // Admin can see all customers, salesman sees only their own
    let query = `SELECT c.*, u.name as created_by_name 
       FROM customers c 
       LEFT JOIN users u ON c.created_by = u.id`;
    let params = [];

    if (userRole !== 'admin') {
      query += ` WHERE c.created_by = ?`;
      params.push(userId);
    }

    query += ` ORDER BY c.created_at DESC`;

    const [customers] = await db.query(query, params);

    res.json({
      success: true,
      data: customers
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customers'
    });
  }
});

// Get customer by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [customers] = await db.query(
      `SELECT c.*, u.name as created_by_name 
       FROM customers c 
       LEFT JOIN users u ON c.created_by = u.id 
       WHERE c.id = ?`,
      [id]
    );

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get customer locations
    const [locations] = await db.query(
      'SELECT * FROM customer_locations WHERE customer_id = ? ORDER BY captured_at DESC',
      [id]
    );

    // Get customer tractors with photos
    const [tractors] = await db.query(
      'SELECT * FROM tractors WHERE customer_id = ? ORDER BY created_at DESC',
      [id]
    );

    // Get photos for each tractor
    const tractorsWithPhotos = await Promise.all(
      tractors.map(async (tractor) => {
        const [photos] = await db.query(
          'SELECT * FROM tractor_photos WHERE tractor_id = ? ORDER BY photo_order ASC',
          [tractor.id]
        );
        console.log(`Tractor ${tractor.id} (${tractor.brand} ${tractor.model}): Found ${photos?.length || 0} photos`);
        if (photos && photos.length > 0) {
          console.log(`  Photo URLs:`, photos.map(p => p.photo_url));
        }
        return {
          ...tractor,
          photos: photos || []
        };
      })
    );

    console.log(`Customer ${id}: Returning ${tractorsWithPhotos.length} tractors with photos`);

    res.json({
      success: true,
      data: {
        ...customers[0],
        locations,
        tractors: tractorsWithPhotos
      }
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer'
    });
  }
});

// Check if mobile number exists
router.get('/check-mobile/:mobile', async (req, res) => {
  try {
    const { mobile } = req.params;

    const [customers] = await db.query(
      'SELECT id, first_name, middle_name, last_name, mobile, address FROM customers WHERE mobile = ?',
      [mobile]
    );

    if (customers.length > 0) {
      res.json({
        success: true,
        exists: true,
        customer: customers[0]
      });
    } else {
      res.json({
        success: true,
        exists: false
      });
    }
  } catch (error) {
    console.error('Check mobile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check mobile number'
    });
  }
});

// Create new customer
router.post('/', async (req, res) => {
  try {
    const {
      first_name,
      middle_name,
      last_name,
      mobile,
      address,
      location,
      tractors
    } = req.body;

    // Validate required fields
    if (!first_name || !last_name || !mobile || !address) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, mobile, and address are required'
      });
    }

    // Check if mobile already exists
    const [existing] = await db.query(
      'SELECT id FROM customers WHERE mobile = ?',
      [mobile]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer with this mobile number already exists'
      });
    }

    // Start transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // Insert customer
      const [result] = await connection.query(
        `INSERT INTO customers 
         (first_name, middle_name, last_name, mobile, address, created_by) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [first_name, middle_name || null, last_name, mobile, address, req.user.id]
      );

      const customerId = result.insertId;

      // Insert location if provided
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

      // Insert tractors if provided
      if (tractors && Array.isArray(tractors)) {
        for (const tractor of tractors) {
          if (tractor.brand && tractor.model && tractor.purpose_for_use) {
            const [tractorResult] = await connection.query(
              `INSERT INTO tractors 
               (customer_id, brand, model, purpose_for_use, purchased_from, purchase_price, notes) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                customerId,
                tractor.brand,
                tractor.model,
                tractor.purpose_for_use,
                tractor.purchased_from || null,
                tractor.purchase_price || null,
                tractor.notes || null
              ]
            );
            
            const tractorId = tractorResult.insertId;
            
            // Insert tractor photos if provided
            console.log(`Tractor ${tractorId}: photos array =`, tractor.photos);
            if (tractor.photos && Array.isArray(tractor.photos) && tractor.photos.length > 0) {
              console.log(`Inserting ${tractor.photos.length} photos for tractor ${tractorId}`);
              for (let i = 0; i < tractor.photos.length; i++) {
                const photoUrl = tractor.photos[i];
                if (photoUrl) {
                  console.log(`Inserting photo ${i + 1} for tractor ${tractorId}: ${photoUrl}`);
                  try {
                    await connection.query(
                      `INSERT INTO tractor_photos (tractor_id, photo_url, photo_order) 
                       VALUES (?, ?, ?)`,
                      [tractorId, photoUrl, i]
                    );
                    console.log(`Successfully inserted photo ${i + 1} for tractor ${tractorId}`);
                  } catch (error) {
                    console.error(`Error inserting photo ${i + 1} for tractor ${tractorId}:`, error);
                    throw error; // Re-throw to trigger rollback
                  }
                } else {
                  console.warn(`Photo ${i + 1} for tractor ${tractorId} is empty/null`);
                }
              }
            } else {
              console.log(`No photos provided for tractor ${tractorId}`);
            }
          }
        }
      }

      await connection.commit();
      connection.release();

      // Update sales metrics for the user
      const { updateSalesMetrics } = await import('../utils/metrics.js');
      await updateSalesMetrics(req.user.id);

      res.status(201).json({
        success: true,
        message: 'Customer created successfully',
        data: { id: customerId }
      });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create customer'
    });
  }
});

// Update customer
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      middle_name,
      last_name,
      mobile,
      address
    } = req.body;

    await db.query(
      `UPDATE customers 
       SET first_name = ?, middle_name = ?, last_name = ?, mobile = ?, address = ? 
       WHERE id = ?`,
      [first_name, middle_name || null, last_name, mobile, address, id]
    );

    res.json({
      success: true,
      message: 'Customer updated successfully'
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update customer'
    });
  }
});

export default router;

