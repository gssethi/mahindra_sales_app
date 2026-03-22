import express from 'express';
import upload from '../config/upload.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticate } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Test endpoint to verify route is working
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Upload route is working!' });
});

// Upload multiple photos (array of files)
router.post('/tractor-photos', authenticate, upload.array('photos', 10), (req, res) => {
  try {
    console.log('Photo upload request received. Files:', req.files?.length || 0);
    
    if (!req.files || req.files.length === 0) {
      console.error('No files received in upload request');
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    // Return relative URLs that the frontend can use
    const fileUrls = req.files.map((file, index) => {
      const url = `/uploads/tractors/${file.filename}`;
      console.log(`Photo ${index + 1} uploaded: ${file.filename} -> ${url}`);
      // Return relative path: /uploads/tractors/filename
      return url;
    });

    console.log(`Successfully uploaded ${fileUrls.length} photos. URLs:`, fileUrls);

    res.json({
      success: true,
      message: 'Photos uploaded successfully',
      data: {
        urls: fileUrls
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload photos'
    });
  }
});

export default router;

