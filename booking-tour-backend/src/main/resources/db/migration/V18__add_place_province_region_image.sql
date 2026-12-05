-- ========================================
-- Migration: V18__add_place_province_region_image.sql
-- Description: Store province, region and image for places (previously mock-only on the frontend).
-- Columns are nullable so places added by hand never block the migration; the API requires
-- province and region from now on.
-- ========================================

ALTER TABLE places
    ADD COLUMN province  VARCHAR(100) NULL,
    ADD COLUMN region    VARCHAR(20)  NULL,
    ADD COLUMN image_url VARCHAR(500) NULL;

-- Backfill province: the text before "(" in the name, e.g. 'Quảng Ninh (Vịnh Hạ Long - Cô Tô)' -> 'Quảng Ninh'
UPDATE places SET province = TRIM(SUBSTRING_INDEX(name, '(', 1)) WHERE province IS NULL;

-- Backfill region for the 20 seeded provinces
UPDATE places SET region = 'NORTH'
WHERE region IS NULL AND province IN ('Quảng Ninh', 'Lào Cai', 'Hà Nội', 'Ninh Bình', 'Hà Giang', 'Cao Bằng');

UPDATE places SET region = 'CENTRAL'
WHERE region IS NULL AND province IN ('Thừa Thiên Huế', 'Đà Nẵng', 'Quảng Nam', 'Quảng Bình', 'Khánh Hòa',
                                      'Lâm Đồng', 'Bình Thuận', 'Phú Yên', 'Bình Định');

UPDATE places SET region = 'SOUTH'
WHERE region IS NULL AND province IN ('Bà Rịa - Vũng Tàu', 'TP. Hồ Chí Minh', 'Kiên Giang', 'Cần Thơ', 'An Giang');
