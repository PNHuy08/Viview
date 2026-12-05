-- ========================================
-- Migration: V14__add_is_cover_to_tour_images.sql
-- Description: Add is_cover and display_order to tour_images for featured card image selection (Idempotent)
-- ========================================

SET @dbname = DATABASE();
SET @tablename = 'tour_images';

SET @columnname1 = 'is_cover';
SET @preparedStatement1 = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname1)
  ) > 0,
  'SELECT 1',
  'ALTER TABLE tour_images ADD COLUMN is_cover BOOLEAN DEFAULT FALSE NOT NULL'
));
PREPARE stmt1 FROM @preparedStatement1;
EXECUTE stmt1;
DEALLOCATE PREPARE stmt1;

SET @columnname2 = 'display_order';
SET @preparedStatement2 = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname2)
  ) > 0,
  'SELECT 1',
  'ALTER TABLE tour_images ADD COLUMN display_order INT DEFAULT 0 NOT NULL'
));
PREPARE stmt2 FROM @preparedStatement2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- Set the first image of each tour to be the cover image by default
UPDATE tour_images ti
JOIN (
    SELECT tour_id, MIN(id) AS min_id
    FROM tour_images
    GROUP BY tour_id
) first_img ON ti.tour_id = first_img.tour_id AND ti.id = first_img.min_id
SET ti.is_cover = TRUE;

