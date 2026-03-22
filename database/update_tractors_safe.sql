-- ============================================
-- Update Tractors Table Schema (Safe Update Mode Compatible)
-- ============================================
-- This version works with MySQL safe update mode
-- ============================================

USE mahindra_sales;

-- Step 1: Add new columns to tractors table
ALTER TABLE tractors
ADD COLUMN IF NOT EXISTS purpose_for_use VARCHAR(50) NULL COMMENT 'Trolley, Loader, Farming',
ADD COLUMN IF NOT EXISTS notes TEXT NULL;

-- Step 2: Remove rate column (if it exists)
ALTER TABLE tractors
DROP COLUMN IF EXISTS rate;

-- Step 3: Update purpose_for_use for existing records
-- This uses the primary key (id) in WHERE clause to satisfy safe update mode
-- First, check if there are any NULL values to update
UPDATE tractors t1
INNER JOIN (
    SELECT id FROM tractors WHERE purpose_for_use IS NULL
) t2 ON t1.id = t2.id
SET t1.purpose_for_use = 'Farming';

-- Alternative simpler method (if above doesn't work):
-- UPDATE tractors SET purpose_for_use = 'Farming' WHERE id > 0 AND purpose_for_use IS NULL;

-- Step 4: Make purpose_for_use NOT NULL
ALTER TABLE tractors
MODIFY COLUMN purpose_for_use VARCHAR(50) NOT NULL;

-- Step 5: Create tractor_photos table for multiple images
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

