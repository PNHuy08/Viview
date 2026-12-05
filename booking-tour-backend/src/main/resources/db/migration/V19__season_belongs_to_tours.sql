-- ========================================================
-- V19: Every tour has exactly one primary season
--   * add the year-round season "Quanh Năm / Không giới hạn mùa" (01/01 - 31/12)
--   * tours without a season become year-round
--   * tours.season_id becomes NOT NULL (FK ON DELETE RESTRICT)
-- Flyway migration for MySQL
-- ========================================================

INSERT INTO seasons (name, start_month, start_day, end_month, end_day)
SELECT 'Quanh Năm / Không giới hạn mùa', 1, 1, 12, 31
WHERE NOT EXISTS (SELECT 1 FROM seasons WHERE name = 'Quanh Năm / Không giới hạn mùa');

UPDATE tours
SET season_id = (SELECT id FROM seasons WHERE name = 'Quanh Năm / Không giới hạn mùa' LIMIT 1)
WHERE season_id IS NULL;

-- ON DELETE SET NULL (V13) cannot coexist with NOT NULL
ALTER TABLE tours DROP FOREIGN KEY fk_tours_season;

ALTER TABLE tours MODIFY season_id INT NOT NULL;

ALTER TABLE tours ADD CONSTRAINT fk_tours_season
    FOREIGN KEY (season_id) REFERENCES seasons (id) ON DELETE RESTRICT;
