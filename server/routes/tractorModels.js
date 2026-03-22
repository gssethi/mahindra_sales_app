// ============================================
// Tractor Models Routes
// ============================================

import express from 'express';
import db from '../config/database.js';

const router = express.Router();

// Note: These routes don't require authentication as they're just reference data

// Get all brands
router.get('/brands', async (req, res) => {
  try {
    const [brands] = await db.query(
      'SELECT DISTINCT brand FROM tractor_models WHERE is_active = TRUE ORDER BY brand ASC'
    );

    const brandList = brands.map(row => row.brand);

    res.json({
      success: true,
      data: brandList
    });
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch brands'
    });
  }
});

// Get models by brand
router.get('/brand/:brand', async (req, res) => {
  try {
    const { brand } = req.params;

    const [models] = await db.query(
      `SELECT model_name, series, hp_range 
       FROM tractor_models 
       WHERE brand = ? AND is_active = TRUE 
       ORDER BY series, model_name ASC`,
      [brand]
    );

    const modelList = models.map(row => row.model_name);

    res.json({
      success: true,
      data: modelList,
      modelsWithDetails: models
    });
  } catch (error) {
    console.error('Get models error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch models'
    });
  }
});

// Get all models (for admin or general use)
router.get('/models', async (req, res) => {
  try {
    const [models] = await db.query(
      `SELECT brand, model_name, series, hp_range 
       FROM tractor_models 
       WHERE is_active = TRUE 
       ORDER BY brand, series, model_name ASC`
    );

    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    console.error('Get all models error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch models'
    });
  }
});

export default router;

