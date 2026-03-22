-- ============================================
-- Mahindra Tractor Sales Database Schema
-- ============================================
-- Database: mahindra_sales
-- Created for: Commonwealth Tractors Sales App
-- ============================================

-- Create database (uncomment if creating fresh)
-- CREATE DATABASE IF NOT EXISTS mahindra_sales CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE mahindra_sales;

-- ============================================
-- Table: users
-- Purpose: Store admin and salesman user accounts
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL COMMENT 'Should be hashed using bcrypt',
    name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'salesman') NOT NULL DEFAULT 'salesman',
    disabled BOOLEAN NOT NULL DEFAULT FALSE,
    first_login BOOLEAN NOT NULL DEFAULT TRUE,
    temporary_password BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_role (role),
    INDEX idx_disabled (disabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: customers
-- Purpose: Store customer information
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NOT NULL,
    mobile VARCHAR(15) NOT NULL UNIQUE,
    address TEXT NOT NULL,
    created_by INT NOT NULL COMMENT 'User ID who created this record',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_mobile (mobile),
    INDEX idx_created_by (created_by),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: customer_locations
-- Purpose: Store GPS location data for each customer entry
-- ============================================
CREATE TABLE IF NOT EXISTS customer_locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    area VARCHAR(100) NULL,
    city VARCHAR(100) NULL,
    state VARCHAR(100) NULL,
    full_address TEXT NULL,
    captured_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: tractors
-- Purpose: Store tractor ownership information
-- ============================================
CREATE TABLE IF NOT EXISTS tractors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    purpose_for_use VARCHAR(50) NOT NULL COMMENT 'Trolley, Loader, Farming',
    purchased_from VARCHAR(200) NULL COMMENT 'Dealer name',
    purchase_price DECIMAL(12, 2) NULL,
    notes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_brand (brand),
    INDEX idx_purpose_for_use (purpose_for_use)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: tractor_photos
-- Purpose: Store multiple photos for each tractor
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
-- Table: enquiries
-- Purpose: Store sales enquiries from customers
-- ============================================
CREATE TABLE IF NOT EXISTS enquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    enquiry_type ENUM('new_purchase', 'repair', 'service') NOT NULL,
    mahindra_model VARCHAR(100) NULL,
    quantity INT NOT NULL DEFAULT 1,
    priority ENUM('hot', 'warm', 'cold') NOT NULL,
    purchase_timeframe VARCHAR(50) NULL COMMENT 'e.g., within-week, 15-days, more-than-15',
    trolley BOOLEAN NOT NULL DEFAULT FALSE,
    implements BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Implements apart from tractor enquiry',
    status VARCHAR(50) NOT NULL DEFAULT 'pending' COMMENT 'pending, in_progress, completed, cancelled',
    created_by INT NOT NULL COMMENT 'Salesman who created this enquiry',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_customer_id (customer_id),
    INDEX idx_created_by (created_by),
    INDEX idx_priority (priority),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: follow_ups
-- Purpose: Store follow-up reminders for enquiries
-- ============================================
CREATE TABLE IF NOT EXISTS follow_ups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enquiry_id INT NULL COMMENT 'Related enquiry, if any',
    customer_id INT NOT NULL,
    assigned_to INT NOT NULL COMMENT 'Salesman assigned to follow up',
    follow_up_date DATE NOT NULL,
    follow_up_time TIME NOT NULL,
    status ENUM('pending', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    notes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_enquiry_id (enquiry_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_assigned_to (assigned_to),
    INDEX idx_follow_up_date (follow_up_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: tractor_models
-- Purpose: Store all tractor models for all brands
-- ============================================
CREATE TABLE IF NOT EXISTS tractor_models (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brand VARCHAR(50) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    hp_range VARCHAR(50) NULL COMMENT 'e.g., 15-25 HP',
    series VARCHAR(100) NULL COMMENT 'e.g., Jivo Series, Arjun Series',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_brand_model (brand, model_name),
    INDEX idx_brand (brand),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: sales_metrics
-- Purpose: Store monthly sales metrics per user
-- ============================================
CREATE TABLE IF NOT EXISTS sales_metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    month INT NOT NULL CHECK (month >= 1 AND month <= 12),
    year INT NOT NULL,
    new_customers INT NOT NULL DEFAULT 0,
    enquiries INT NOT NULL DEFAULT 0,
    tractors_sold INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_month_year (user_id, month, year),
    INDEX idx_user_id (user_id),
    INDEX idx_year_month (year, month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Insert Default Admin User
-- ============================================
-- Default password: admin123 (should be hashed in production)
-- Password hash for 'admin123' using bcrypt (cost 10)
INSERT INTO users (username, password, name, role, disabled, first_login, temporary_password) 
VALUES ('admin', '$2b$10$rQZ8K8K8K8K8K8K8K8K8OeZ8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', 'Admin User', 'admin', FALSE, FALSE, FALSE)
ON DUPLICATE KEY UPDATE username=username;

-- Note: Replace the password hash above with actual bcrypt hash of 'admin123'
-- You can generate it using: bcrypt.hashSync('admin123', 10)
-- Or in Node.js: const bcrypt = require('bcrypt'); bcrypt.hash('admin123', 10)

-- ============================================
-- End of Schema
-- ============================================

