-- ============================================
-- Fix NULL values in purpose_for_use before making it NOT NULL
-- ============================================

USE mahindra_sales;

-- Step 1: Check if there are any NULL values
SELECT COUNT(*) as null_count 
FROM tractors 
WHERE purpose_for_use IS NULL;

-- Step 2: Update all NULL values using primary key (safe update mode compatible)
-- This will update ALL records that have NULL, regardless of why they're NULL
UPDATE tractors 
SET purpose_for_use = 'Farming' 
WHERE id > 0 AND (purpose_for_use IS NULL OR purpose_for_use = '');

-- Step 3: Verify no NULL values remain
SELECT COUNT(*) as remaining_nulls 
FROM tractors 
WHERE purpose_for_use IS NULL;

-- Step 4: Now make it NOT NULL (only run this if remaining_nulls is 0)
ALTER TABLE tractors
MODIFY COLUMN purpose_for_use VARCHAR(50) NOT NULL;

-- ============================================
-- Alternative: If you want to update specific records
-- ============================================
-- If you know which records need updating, you can use:
-- UPDATE tractors SET purpose_for_use = 'Farming' WHERE id IN (1, 2, 3);

