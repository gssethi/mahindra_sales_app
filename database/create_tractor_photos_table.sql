-- ============================================
-- Create tractor_photos Table
-- ============================================
-- Run this to create the tractor_photos table
-- ============================================

USE mahindra_sales;

-- Create tractor_photos table for multiple images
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

-- Verify table was created
SELECT 'tractor_photos table created successfully!' AS status;
DESCRIBE tractor_photos;

