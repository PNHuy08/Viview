-- ========================================================
-- V16: Fix Vietnamese UTF-8 Text in Review Seed Data
-- ========================================================

-- Fix corrupted Vietnamese names, addresses and review contents
-- introduced by V6__create_review_management_schema_and_seed.sql.

-- 1. Fix seeded user information
UPDATE users
SET
    full_name = 'Nguyễn Thu Hà',
    address = 'Ba Đình, Hà Nội'
WHERE email = 'manager.ha@tourbooking.vn';

UPDATE users
SET
    full_name = 'Trần Thị Mai',
    address = 'Cầu Giấy, Hà Nội'
WHERE email = 'mai.tran@gmail.com';

UPDATE users
SET
    full_name = 'Lê Hoàng Nam',
    address = 'Thanh Xuân, Hà Nội'
WHERE email = 'nam.le@gmail.com';

UPDATE users
SET
    full_name = 'Nguyễn Văn Hào',
    address = 'Hải Châu, Đà Nẵng'
WHERE email = 'hao.nguyen@gmail.com';

UPDATE users
SET
    full_name = 'Đỗ Mạnh Cường',
    address = 'Lê Chân, Hải Phòng'
WHERE email = 'cuong.do@gmail.com';

UPDATE users
SET
    address = 'Ba Đình, Hà Nội'
WHERE email = 'admin.system@tourbooking.vn';


-- 2. Fix corrupted review content
UPDATE reviews r
JOIN users u ON r.user_id = u.id
SET r.content =
    'Du thuyền rất đẹp và sạch sẽ, đồ ăn hải sản tươi ngon đầy đặn. Hướng dẫn viên vui tính và nhiệt tình chăm sóc cả đoàn. Rất đáng tiền!'
WHERE u.email = 'mai.tran@gmail.com';

UPDATE reviews r
JOIN users u ON r.user_id = u.id
SET r.content =
    'Gia đình mình có bé nhỏ đi cùng được các bạn nhân viên hỗ trợ rất chu đáo. View phòng ngủ nhìn thẳng ra vịnh cực kỳ chill. Sẽ ủng hộ tiếp!'
WHERE u.email = 'nam.le@gmail.com';

UPDATE reviews r
JOIN users u ON r.user_id = u.id
SET r.content =
    'Cầu Vàng Bà Nà Hills tuyệt đẹp, Hội An về đêm lung linh đèn lồng. Khách sạn 4 sao gần biển Mỹ Khê đi lại rất thuận tiện.'
WHERE u.email = 'hao.nguyen@gmail.com';

UPDATE reviews r
JOIN users u ON r.user_id = u.id
SET r.content =
    'Thời tiết se lạnh săn được biển mây Fansipan tuyệt vời. Đồ ăn đặc sản Tây Bắc rất hợp khẩu vị.'
WHERE u.email = 'cuong.do@gmail.com';


-- 3. Fix review status in case existing V6 data is incomplete
UPDATE reviews r
JOIN users u ON r.user_id = u.id
SET r.status = 'APPROVED'
WHERE u.email IN (
    'mai.tran@gmail.com',
    'nam.le@gmail.com',
    'hao.nguyen@gmail.com',
    'cuong.do@gmail.com'
);