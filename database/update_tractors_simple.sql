-- ============================================
-- Simple Update for Tractors Table
-- ============================================
-- Run this if the JOIN method doesn't work
-- ============================================

USE mahindra_sales;

-- Step 1: Add columns (if not done already)
ALTER TABLE tractors
ADD COLUMN IF NOT EXISTS purpose_for_use VARCHAR(50) NULL COMMENT 'Trolley, Loader, Farming',
ADD COLUMN IF NOT EXISTS notes TEXT NULL;

-- Step 2: Remove rate column
ALTER TABLE tractors
DROP COLUMN IF EXISTS rate;

-- Step 3: Update existing records using primary key
-- This uses id > 0 (which uses the primary key) to satisfy safe update mode
UPDATE tractors 
SET purpose_for_use = 'Farming' 
WHERE id > 0 AND purpose_for_use IS NULL;

-- Step 4: Make purpose_for_use NOT NULL
ALTER TABLE tractors
MODIFY COLUMN purpose_for_use VARCHAR(50) NOT NULL;

-- Step 5: Create tractor_photos table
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

