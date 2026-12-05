-- ========================================================
-- V20: Drop the promotions table (replaced by vouchers)
-- No other table references promotions; its own foreign keys
-- (fk_promotions_season, fk_promotions_tour) go with it.
-- IRREVERSIBLE: back up the table before running on a shared database.
-- Flyway migration for MySQL
-- ========================================================

DROP TABLE IF EXISTS promotions;
