-- ============================================
-- Update Tractors Table Schema (Fixed for Safe Update Mode)
-- ============================================
-- Run this to update the tractors table structure
-- This version works with MySQL safe update mode
-- ============================================

USE mahindra_sales;

-- Add new columns to tractors table
ALTER TABLE tractors
ADD COLUMN IF NOT EXISTS purpose_for_use VARCHAR(50) NULL COMMENT 'Trolley, Loader, Farming',
ADD COLUMN IF NOT EXISTS notes TEXT NULL;

-- Remove rate column (if it exists)
ALTER TABLE tractors
DROP COLUMN IF EXISTS rate;

-- Update purpose_for_use to NOT NULL after data migration
-- First, set default value for existing records
-- Using customer_id in WHERE to satisfy safe update mode (customer_id is a key column)
UPDATE tractors SET purpose_for_use = 'Farming' 
WHERE purpose_for_use IS NULL AND customer_id IS NOT NULL;

-- Then make it NOT NULL
ALTER TABLE tractors
MODIFY COLUMN purpose_for_use VARCHAR(50) NOT NULL;

-- ============================================
-- Create tractor_photos table for multiple images
-- ============================================
CREATE TABLE IF NOT EXISTS tractor_photos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tractor_id INT NOT NULL,
    photo_url VARCHAR(500) NOT NULL COMMENT 'Path to stored photo file',
    photo_order INT NOT NULL DEFAULT 0 COMMENT 'Order of photo (for display)',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tractor_id) REFERENCES tractors(id) ON DELETE CASCADE,
    INDEX idx_tractor_id (tractor_id),
    INDEX idx_photo_order (photo_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- End of Update
-- ============================================

