-- ============================================
-- Update Follow-up System Schema
-- ============================================
-- This migration adds support for the new follow-up behavior:
-- 1. Auto-assigned follow-ups tied to enquiries
-- 2. Closure tracking (Won/Lost with reasons)
-- 3. Next follow-up date tracking on enquiries
-- ============================================

-- Add next_follow_up_date to enquiries table
ALTER TABLE enquiries 
ADD COLUMN next_follow_up_date DATE NULL 
COMMENT 'Next scheduled follow-up date (auto-calculated based on priority)' 
AFTER status;

-- Update enquiry status to include 'won' and 'lost'
-- Note: status is VARCHAR(50), so we can use any values, but let's document the valid ones:
-- pending, in_progress, won, lost, cancelled
-- (This is a comment/documentation change, no ALTER needed for VARCHAR)

-- Update follow_ups table to support closure
ALTER TABLE follow_ups 
ADD COLUMN closure_status ENUM('open', 'won', 'lost') NOT NULL DEFAULT 'open' 
COMMENT 'Follow-up closure status: open, won, lost' 
AFTER status;

ALTER TABLE follow_ups 
ADD COLUMN closure_reason VARCHAR(100) NULL 
COMMENT 'Reason for closure: purchased_elsewhere, price_issue, finance_issue, postponed, not_interested' 
AFTER closure_status;

-- Add index for faster queries on next_follow_up_date
ALTER TABLE enquiries 
ADD INDEX idx_next_follow_up_date (next_follow_up_date);

-- Add index for follow-ups by enquiry
ALTER TABLE follow_ups 
ADD INDEX idx_follow_up_enquiry_status (enquiry_id, closure_status);

