-- Migration: Add new fields to enquiries table
-- Date: 2024
-- Description: Adds tractor_location, registration_state_preference, and payment_mode fields to enquiries table
-- Note: Run this migration script on your database to add the new columns

-- For MySQL 5.7 and earlier (doesn't support IF NOT EXISTS for ALTER TABLE)
-- Run these commands one by one, or uncomment if using MySQL 8.0+

-- Add tractor_location column
ALTER TABLE enquiries 
ADD COLUMN tractor_location VARCHAR(255) NULL 
COMMENT 'Location where tractor will be used' 
AFTER justdial;

-- Add registration_state_preference column
ALTER TABLE enquiries 
ADD COLUMN registration_state_preference VARCHAR(100) NULL 
COMMENT 'Preferred state for vehicle registration' 
AFTER tractor_location;

-- Add payment_mode column
ALTER TABLE enquiries 
ADD COLUMN payment_mode ENUM('cash', 'finance') NOT NULL DEFAULT 'cash' 
COMMENT 'Payment mode: Cash or Finance' 
AFTER registration_state_preference;

-- Note: If columns already exist, you'll get an error. That's okay - the columns are already there.
-- For MySQL 8.0+ with IF NOT EXISTS support, you can use:
-- ALTER TABLE enquiries 
-- ADD COLUMN IF NOT EXISTS tractor_location VARCHAR(255) NULL 
-- COMMENT 'Location where tractor will be used' 
-- AFTER justdial;

