-- ========================================================
-- V13: Add season_id to tours and link existing tours to seasons
-- Flyway migration for MySQL
-- ========================================================

ALTER TABLE tours ADD COLUMN season_id INT NULL;

ALTER TABLE tours ADD CONSTRAINT fk_tours_season 
    FOREIGN KEY (season_id) REFERENCES seasons (id) ON DELETE SET NULL;

CREATE INDEX idx_tours_season_id ON tours (season_id);

-- Update existing tours with realistic seasons based on category / destination
UPDATE tours t 
SET season_id = 2 
WHERE t.category_id = 1 OR t.tour_code LIKE '%DN%' OR t.tour_code LIKE '%KG%' OR t.tour_code LIKE '%QN%' OR t.tour_code LIKE '%KH%';

UPDATE tours t 
SET season_id = 3 
WHERE t.category_id = 2 OR t.tour_code LIKE '%HG%' OR t.tour_code LIKE '%LC%' OR t.tour_code LIKE '%YB%';

UPDATE tours t 
SET season_id = 4 
WHERE t.category_id = 4 OR t.tour_code LIKE '%LD%' OR t.tour_code LIKE '%CB%' OR t.tour_code LIKE '%SL%';

UPDATE tours t 
SET season_id = 1 
WHERE season_id IS NULL;
