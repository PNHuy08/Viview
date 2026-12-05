-- ========================================================
-- V6: Review Management Schema Enhancement and Seed Data
-- ========================================================

-- 1. Modify reviews table to allow nullable booking_id and add status
ALTER TABLE reviews MODIFY booking_id INT NULL;

-- Check and add status column
SET @exist := (SELECT COUNT(*) FROM information_schema.columns
               WHERE table_schema = DATABASE()
                 AND table_name = 'reviews'
                 AND column_name = 'status');
SET @sqlstmt := IF(@exist = 0, 'ALTER TABLE reviews ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT ''APPROVED''', 'SELECT ''status column already exists''');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Create index for review status if not exists
SET @idx_exist := (SELECT COUNT(*) FROM information_schema.statistics
                   WHERE table_schema = DATABASE()
                     AND table_name = 'reviews'
                     AND index_name = 'idx_reviews_status');
SET @sqlstmt := IF(@idx_exist = 0, 'CREATE INDEX idx_reviews_status ON reviews (status)', 'SELECT ''index idx_reviews_status already exists''');
PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. Seed Admin & Customer Users for Reviews Demo
-- Standard BCrypt Hash for Password123@: $2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa
-- Seed Manager User (TOUR_MANAGER role) - Nguyá»…n Thu HĂ  (TrÆ°á»Ÿng PhĂ²ng Váº­n HĂ nh)
INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'TOUR_MANAGER' LIMIT 1),
    'Nguyá»…n Thu HĂ ',
    'manager.ha@tourbooking.vn',
    '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0987654321',
    'Ba ÄĂ¬nh, HĂ  Ná»™i',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'manager.ha@tourbooking.vn');

-- Seed System Administrator (ADMIN role)
INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'ADMIN' LIMIT 1),
    'Admin System',
    'admin.system@tourbooking.vn',
    '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0987654321',
    'Ba ÄĂ¬nh, HĂ  Ná»™i',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin.system@tourbooking.vn');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'CUSTOMER' LIMIT 1),
    'Tráº§n Thá»‹ Mai',
    'mai.tran@gmail.com',
    '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0911223344',
    'Cáº§u Giáº¥y, HĂ  Ná»™i',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'mai.tran@gmail.com');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'CUSTOMER' LIMIT 1),
    'LĂª HoĂ ng Nam',
    'nam.le@gmail.com',
    '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0922334455',
    'Thanh XuĂ¢n, HĂ  Ná»™i',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'nam.le@gmail.com');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'CUSTOMER' LIMIT 1),
    'Nguyá»…n VÄƒn HĂ o',
    'hao.nguyen@gmail.com',
    '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0933445566',
    'Háº£i ChĂ¢u, ÄĂ  Náºµng',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'hao.nguyen@gmail.com');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'CUSTOMER' LIMIT 1),
    'Äá»— Máº¡nh CÆ°á»ng',
    'cuong.do@gmail.com',
    '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0944556677',
    'LĂª ChĂ¢n, Háº£i PhĂ²ng',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'cuong.do@gmail.com');

-- Update all accounts to have the standard working password 'Password123@' and be active
UPDATE users
SET password_hash = '$2a$10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    is_active = TRUE;

-- 3. Seed Mockup Reviews matching UI exactly
-- Review 1: Tráº§n Thá»‹ Mai - Háº¡ Long (5.0 sao)
INSERT INTO reviews (tour_id, user_id, rating, content, status, created_at)
SELECT
    (SELECT id FROM tours WHERE tour_code = 'TOUR-QN-001' LIMIT 1),
    (SELECT id FROM users WHERE email = 'mai.tran@gmail.com' LIMIT 1),
    5,
    'Du thuyá»n ráº¥t Ä‘áº¹p vĂ  sáº¡ch sáº½, Ä‘á»“ Äƒn háº£i sáº£n tÆ°Æ¡i ngon Ä‘áº§y Ä‘áº·n. HÆ°á»›ng dáº«n viĂªn vui tĂ­nh vĂ  nhiá»‡t tĂ¬nh chÄƒm sĂ³c cáº£ Ä‘oĂ n. Ráº¥t Ä‘Ă¡ng tiá»n!',
    'APPROVED',
    '2026-09-12 10:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE u.email = 'mai.tran@gmail.com'
);

-- Review 2: LĂª HoĂ ng Nam - Háº¡ Long (5.0 sao)
INSERT INTO reviews (tour_id, user_id, rating, content, status, created_at)
SELECT
    (SELECT id FROM tours WHERE tour_code = 'TOUR-QN-001' LIMIT 1),
    (SELECT id FROM users WHERE email = 'nam.le@gmail.com' LIMIT 1),
    5,
    'Gia Ä‘Ă¬nh mĂ¬nh cĂ³ bĂ© nhá» Ä‘i cĂ¹ng Ä‘Æ°á»£c cĂ¡c báº¡n nhĂ¢n viĂªn há»— trá»£ ráº¥t chu Ä‘Ă¡o. View phĂ²ng ngá»§ nhĂ¬n tháº³ng ra vá»‹nh cá»±c ká»³ chill. Sáº½ á»§ng há»™ tiáº¿p!',
    'APPROVED',
    '2026-10-01 14:30:00'
WHERE NOT EXISTS (
    SELECT 1 FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE u.email = 'nam.le@gmail.com'
);

-- Review 3: Nguyá»…n VÄƒn HĂ o - ÄĂ  Náºµng (5.0 sao)
INSERT INTO reviews (tour_id, user_id, rating, content, status, created_at)
SELECT
    (SELECT id FROM tours WHERE tour_code = 'TOUR-DN-001' LIMIT 1),
    (SELECT id FROM users WHERE email = 'hao.nguyen@gmail.com' LIMIT 1),
    5,
    'Cáº§u VĂ ng BĂ  NĂ  Hills tuyá»‡t Ä‘áº¹p, Há»™i An vá» Ä‘Ăªm lung linh Ä‘Ă¨n lá»“ng. KhĂ¡ch sáº¡n 4 sao gáº§n biá»ƒn Má»¹ KhĂª Ä‘i láº¡i ráº¥t thuáº­n tiá»‡n.',
    'APPROVED',
    '2026-08-15 09:15:00'
WHERE NOT EXISTS (
    SELECT 1 FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE u.email = 'hao.nguyen@gmail.com'
);

-- Review 4: Äá»— Máº¡nh CÆ°á»ng - Sa Pa (4.0 sao)
INSERT INTO reviews (tour_id, user_id, rating, content, status, created_at)
SELECT
    (SELECT id FROM tours WHERE tour_code = 'TOUR-LC-001' LIMIT 1),
    (SELECT id FROM users WHERE email = 'cuong.do@gmail.com' LIMIT 1),
    4,
    'Thá»i tiáº¿t se láº¡nh sÄƒn Ä‘Æ°á»£c biá»ƒn mĂ¢y Fansipan tuyá»‡t vá»i. Äá»“ Äƒn Ä‘áº·c sáº£n TĂ¢y Báº¯c ráº¥t há»£p kháº©u vá»‹.',
    'APPROVED',
    '2026-06-25 16:45:00'
WHERE NOT EXISTS (
    SELECT 1 FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE u.email = 'cuong.do@gmail.com'
);
