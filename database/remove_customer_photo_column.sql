-- ============================================
-- Remove Customer Photo Column
-- ============================================
-- This script removes the photo_url column from the customers table
-- since the customer photo upload feature has been removed
-- ============================================

USE mahindra_sales;

-- Remove photo_url column from customers table
ALTER TABLE customers
DROP COLUMN IF EXISTS photo_url;

-- ============================================
-- End of Migration
-- ============================================

