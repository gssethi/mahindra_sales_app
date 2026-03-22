-- Migration: Add justdial column to enquiries table
-- Run this SQL script on your database to add the justdial field

ALTER TABLE enquiries 
ADD COLUMN justdial BOOLEAN NOT NULL DEFAULT FALSE 
COMMENT 'Whether enquiry came from Justdial' 
AFTER implements;

