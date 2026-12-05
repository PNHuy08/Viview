-- ========================================
-- V11: Add is_active column to tour_categories
-- ========================================

ALTER TABLE tour_categories ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;
