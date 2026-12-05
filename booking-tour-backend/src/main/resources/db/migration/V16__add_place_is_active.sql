-- ========================================
-- V16: Soft delete for places
-- Deleted places are kept and flagged inactive instead of being removed.
-- ========================================

ALTER TABLE places ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;
