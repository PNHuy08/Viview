-- ========================================
-- V15: Seed TOUR_GUIDE user
-- ========================================

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT
    (SELECT id FROM user_roles WHERE name = 'TOUR_GUIDE' LIMIT 1),
    'Nguyễn Thu Hà',
    'guide.tu@tourbooking.vn',
    '2a10$2SUzQOSIUx0sLRSFchoUleNaNovl5MDEi5aMRqF7hZ/Ic5cpu7sNa',
    '0987654321',
    'Rạch Giá, An Giang',
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM users
    WHERE email = 'guide.tu@tourbooking.vn'
);