-- ========================================================
-- V7: Add parent_id to reviews for hierarchical replies
-- ========================================================

SET @exist := (SELECT COUNT(*) FROM information_schema.columns
               WHERE table_schema = DATABASE()
                 AND table_name = 'reviews'
                 AND column_name = 'parent_id');
SET @sqlstmt := IF(@exist = 0, 'ALTER TABLE reviews ADD COLUMN parent_id INT NULL', 'SELECT ''parent_id column already exists''');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @fk_exist := (SELECT COUNT(*) FROM information_schema.table_constraints
                  WHERE table_schema = DATABASE()
                    AND table_name = 'reviews'
                    AND constraint_name = 'fk_reviews_parent');
SET @sqlstmt := IF(@fk_exist = 0, 'ALTER TABLE reviews ADD CONSTRAINT fk_reviews_parent FOREIGN KEY (parent_id) REFERENCES reviews(id) ON DELETE CASCADE', 'SELECT ''fk_reviews_parent already exists''');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @idx_exist := (SELECT COUNT(*) FROM information_schema.statistics
                   WHERE table_schema = DATABASE()
                     AND table_name = 'reviews'
                     AND index_name = 'idx_reviews_parent_id');
SET @sqlstmt := IF(@idx_exist = 0, 'CREATE INDEX idx_reviews_parent_id ON reviews (parent_id)', 'SELECT ''idx_reviews_parent_id already exists''');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
