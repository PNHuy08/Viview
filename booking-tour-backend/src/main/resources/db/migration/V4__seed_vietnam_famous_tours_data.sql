-- ========================================================
-- V4: Seed Real Tour Data for 20 Famous Provinces of Vietnam
-- Flyway migration for MySQL
-- ========================================================

-- ========================================================
-- 1. USER ROLES & TOUR GUIDE USERS
-- ========================================================
INSERT INTO user_roles (name)
SELECT 'ADMIN' WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE name = 'ADMIN');

INSERT INTO user_roles (name)
SELECT 'TOUR_GUIDE' WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE name = 'TOUR_GUIDE');

INSERT INTO user_roles (name)
SELECT 'TOUR_MANAGER' WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE name = 'TOUR_MANAGER');

-- Seed tour guides (if not exists) to satisfy fk_tour_departures_guide
INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT 
    (SELECT id FROM user_roles WHERE name = 'TOUR_GUIDE' LIMIT 1),
    'Nguyễn Văn Hùng',
    'guide.hung@tourbooking.vn',
    '$2a$10$wK1mJzEa/mZgJz6mN1rN.u5a4sUjE9K0uA8LgW6r0x3C4F8D1Y9Zq',
    '0901234567',
    'Hoàn Kiếm, Hà Nội',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'guide.hung@tourbooking.vn');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT 
    (SELECT id FROM user_roles WHERE name = 'TOUR_GUIDE' LIMIT 1),
    'Trần Thị Thu Hà',
    'guide.ha@tourbooking.vn',
    '$2a$10$wK1mJzEa/mZgJz6mN1rN.u5a4sUjE9K0uA8LgW6r0x3C4F8D1Y9Zq',
    '0912345678',
    'Hải Châu, Đà Nẵng',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'guide.ha@tourbooking.vn');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT 
    (SELECT id FROM user_roles WHERE name = 'TOUR_GUIDE' LIMIT 1),
    'Lê Hoàng Nam',
    'guide.nam@tourbooking.vn',
    '$2a$10$wK1mJzEa/mZgJz6mN1rN.u5a4sUjE9K0uA8LgW6r0x3C4F8D1Y9Zq',
    '0923456789',
    'Quận 1, TP. Hồ Chí Minh',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'guide.nam@tourbooking.vn');

INSERT INTO users (role_id, full_name, email, password_hash, phone, address, is_active)
SELECT 
    (SELECT id FROM user_roles WHERE name = 'TOUR_GUIDE' LIMIT 1),
    'Phạm Minh Tuấn',
    'guide.tuan@tourbooking.vn',
    '$2a$10$wK1mJzEa/mZgJz6mN1rN.u5a4sUjE9K0uA8LgW6r0x3C4F8D1Y9Zq',
    '0934567890',
    'Ninh Kiều, Cần Thơ',
    TRUE
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'guide.tuan@tourbooking.vn');


-- ========================================================
-- 2. SEASONS (4 Mùa trong năm)
-- ========================================================
INSERT INTO seasons (name, start_month, start_day, end_month, end_day)
SELECT 'Mùa Xuân - Lễ Hội & Sắc Hoa', 1, 1, 3, 31
WHERE NOT EXISTS (SELECT 1 FROM seasons WHERE name = 'Mùa Xuân - Lễ Hội & Sắc Hoa');

INSERT INTO seasons (name, start_month, start_day, end_month, end_day)
SELECT 'Mùa Hè - Biển Xanh Vẫy Gọi', 4, 1, 7, 31
WHERE NOT EXISTS (SELECT 1 FROM seasons WHERE name = 'Mùa Hè - Biển Xanh Vẫy Gọi');

INSERT INTO seasons (name, start_month, start_day, end_month, end_day)
SELECT 'Mùa Thu - Mùa Vàng & Săn Mây', 8, 1, 10, 31
WHERE NOT EXISTS (SELECT 1 FROM seasons WHERE name = 'Mùa Thu - Mùa Vàng & Săn Mây');

INSERT INTO seasons (name, start_month, start_day, end_month, end_day)
SELECT 'Mùa Đông - Nghỉ Dưỡng Sương Mờ', 11, 1, 12, 31
WHERE NOT EXISTS (SELECT 1 FROM seasons WHERE name = 'Mùa Đông - Nghỉ Dưỡng Sương Mờ');


-- ========================================================
-- 3. TOUR CATEGORIES (Danh mục tour)
-- ========================================================
INSERT INTO tour_categories (name)
SELECT 'Du Lịch Biển Đảo'
WHERE NOT EXISTS (SELECT 1 FROM tour_categories WHERE name = 'Du Lịch Biển Đảo');

INSERT INTO tour_categories (name)
SELECT 'Du Lịch Khám Phá & Trekking'
WHERE NOT EXISTS (SELECT 1 FROM tour_categories WHERE name = 'Du Lịch Khám Phá & Trekking');

INSERT INTO tour_categories (name)
SELECT 'Du Lịch Văn Hóa & Di Sản'
WHERE NOT EXISTS (SELECT 1 FROM tour_categories WHERE name = 'Du Lịch Văn Hóa & Di Sản');

INSERT INTO tour_categories (name)
SELECT 'Du Lịch Nghỉ Dưỡng & Sinh Thái'
WHERE NOT EXISTS (SELECT 1 FROM tour_categories WHERE name = 'Du Lịch Nghỉ Dưỡng & Sinh Thái');

INSERT INTO tour_categories (name)
SELECT 'Du Thuyền Cao Cấp'
WHERE NOT EXISTS (SELECT 1 FROM tour_categories WHERE name = 'Du Thuyền Cao Cấp');

INSERT INTO tour_categories (name)
SELECT 'Tour Trải Nghiệm Mạo Hiểm'
WHERE NOT EXISTS (SELECT 1 FROM tour_categories WHERE name = 'Tour Trải Nghiệm Mạo Hiểm');


-- ========================================================
-- 4. PLACES (20 Tỉnh/Thành phố nổi tiếng nhất Việt Nam)
-- ========================================================
INSERT INTO places (name, description) VALUES
('Quảng Ninh (Vịnh Hạ Long - Cô Tô)', 'Kỳ quan thiên nhiên thế giới với hàng nghìn đảo đá vôi kỳ vĩ, làn nước xanh màu ngọc lục bảo và những du thuyền đẳng cấp.'),
('Lào Cai (Sa Pa - Fansipan)', 'Xứ sở sương mù nổi tiếng với đỉnh Fansipan nóc nhà Đông Dương, thung lũng Mường Hoa và những thửa ruộng bậc thang kỳ vĩ.'),
('Hà Nội (Thủ Đô Ngàn Năm Văn Hiến)', 'Trái tim của đất nước với 36 phố phường cổ kính, Hồ Hoàn Kiếm thơ mộng, Hoàng Thành Thăng Long và ẩm thực truyền thống phong phú.'),
('Ninh Bình (Tràng An - Tam Cốc - Hang Múa)', 'Vịnh Hạ Long trên cạn sở hữu di sản hỗn hợp thế giới Tràng An, Tam Cốc Bích Động và quần thể chùa Bái Đính linh thiêng.'),
('Hà Giang (Đồng Văn - Mã Pí Lèng - Nho Quế)', 'Cung đường phượt Đông Bắc ngoạn mục với cao nguyên đá Đồng Văn, đèo Mã Pí Lèng hùng vĩ và dòng sông Nho Quế xanh biếc.'),
('Thừa Thiên Huế (Cố Đô Di Sản - Sông Hương)', 'Vùng đất cố đô thanh bình lưu giữ kiến trúc lăng tẩm hoàng cung triều Nguyễn, chùa Thiên Mụ và nhã nhạc cung đình Huế.'),
('Đà Nẵng (Bà Nà Hills - Bán Đảo Sơn Trà)', 'Thành phố đáng sống bậc nhất Việt Nam với cây Cầu Vàng Bà Nà Hills nổi tiếng toàn cầu, bãi biển Mỹ Khê và Cầu Rồng phun lửa.'),
('Quảng Nam (Phố Cổ Hội An - Mỹ Sơn)', 'Di sản văn hóa thế giới với những ngôi nhà cổ tường vàng rực rỡ đèn lồng, sông Hoài thơ mộng và thánh địa Mỹ Sơn ngàn năm.'),
('Quảng Bình (Phong Nha - Kẻ Bàng - Động Thiên Đường)', 'Vương quốc hang động thế giới sở hữu hệ thống thạch nhũ tráng lệ triệu năm, suối Nước Moọc trong xanh và Hang Tối kỳ thú.'),
('Khánh Hòa (Thành Phố Biển Nha Trang)', 'Vịnh biển đẹp bậc nhất hành tinh với bãi cát trắng mịn, hệ sinh thái san hô phong phú tại Hòn Mun và khu vui chơi VinWonders.'),
('Lâm Đồng (Thành Phố Ngàn Hoa Đà Lạt)', 'Thành phố ngàn hoa trên cao nguyên Langbiang với không khí se lạnh quanh năm, hồ Tuyền Lâm, rừng thông reo và đồi săn mây Cầu Đất.'),
('Bình Thuận (Phan Thiết - Mũi Né - Bàu Trắng)', 'Thủ phủ resort với những đồi cát bay mênh mông, tiểu sa mạc Sahara Bàu Trắng, làng chài Mũi Né tấp nập và hải sản tươi ngon.'),
('Bà Rịa - Vũng Tàu (Thành Phố Biển Vũng Tàu)', 'Điểm đến biển quen thuộc với Bãi Sau, Tượng Chúa Kito Vua ngắm trọn biển trời, ngọn Hải Đăng cổ kính và đồi Con Heo.'),
('TP. Hồ Chí Minh (Hòn Ngọc Viễn Đông)', 'Trung tâm kinh tế sôi động bậc nhất Việt Nam với Dinh Độc Lập, Nhà thờ Đức Bà, Bưu điện Trung tâm và nhịp sống đêm hoa lệ.'),
('Kiên Giang (Đảo Ngọc Phú Quốc)', 'Hòn đảo thiên đường với bãi Sao cát trắng, cáp treo Hòn Thơm vượt biển dài nhất thế giới, Grand World và hoàng hôn Sunset Town.'),
('Cần Thơ (Thủ Phủ Sông Nước Miền Tây)', 'Đặc trưng văn hóa Nam Bộ với chợ nổi Cái Răng tấp nập ghe xuồng từ sớm tinh mơ, bến Ninh Kiều lung linh và vườn trái cây trĩu quả.'),
('An Giang (Thất Sơn - Rừng Tràm Trà Sư)', 'Vùng đất tâm linh và sinh thái độc đáo miền Tây với rừng tràm ngập nước Trà Sư xanh ngát, Miếu Bà Chúa Xứ Núi Sam linh thiêng.'),
('Phú Yên (Xứ Sở Hoa Vàng Trên Cỏ Xanh)', 'Vẻ đẹp hoang sơ kỳ vĩ với di tích địa chất Gành Đá Đĩa tổ ong độc nhất vô nhị, Bãi Xép mộng mơ và ngọn hải đăng đón bình minh Mũi Điện.'),
('Bình Định (Quy Nhơn - Kỳ Co - Eo Gió)', 'Vùng đất võ trời văn với bãi tắm Kỳ Co trong vắt ví như Maldives thu nhỏ, cung đường đón gió Eo Gió tuyệt đẹp và tháp đôi Chăm Pa.'),
('Cao Bằng (Thác Bản Giốc - Pác Bó)', 'Vẻ đẹp non nước hữu tình với đại thác Bản Giốc hùng vĩ nhất Đông Nam Á, động Ngườm Ngao và di tích lịch sử suối Lê Nin trong vắt.');


-- ========================================================
-- 5. TOURS (20 Tour đặc sắc tương ứng 20 tỉnh thành)
-- ========================================================

-- 1. Quảng Ninh
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-QN-001',
    'Khám Phá Vịnh Hạ Long – Du Thuyền 5 Sao 3N2Đ',
    'Trải nghiệm hải trình du thuyền 5 sao đẳng cấp giữa lòng di sản thiên nhiên thế giới Vịnh Hạ Long. Chiêm ngưỡng hang Sửng Sốt, chèo kayak tại hang Luồn, tắm biển đảo Ti Tốp và thưởng thức tiệc BBQ hải sản thượng hạng trên boong tàu ngắm hoàng hôn.',
    3490000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Thuyền Cao Cấp' LIMIT 1)
);

-- 2. Lào Cai
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-LC-001',
    'Chinh Phục Fansipan & Săn Mây Sa Pa 2N1Đ',
    'Hành trình chạm tay vào cột mốc Nóc nhà Đông Dương Fansipan hùng vĩ bằng hệ thống cáp treo 3 dây hiện đại. Tản bộ thăm bản Cát Cát cổ kính của người H''Mông, check-in đèo Ô Quy Hồ và thưởng thức đặc sản lẩu cá hồi, thắng cố Sa Pa.',
    2190000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Khám Phá & Trekking' LIMIT 1)
);

-- 3. Hà Nội
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-HN-001',
    'Khám Phá Hà Nội 36 Phố Phường & Tinh Hoa Văn Hóa 1N',
    'Hành trình khám phá nét đẹp ngàn năm văn hiến: viếng Lăng Bác, tham quan Văn Miếu Quốc Tử Giám - trường đại học đầu tiên của Việt Nam, dạo quanh Hồ Hoàn Kiếm, Đền Ngọc Sơn và thưởng thức cà phê trứng trứ danh cùng bún chả Hà thành.',
    950000.00,
    1,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Văn Hóa & Di Sản' LIMIT 1)
);

-- 4. Ninh Bình
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-NB-001',
    'Tuyệt Tác Di Sản Ninh Bình: Tràng An – Bái Đính – Hang Múa 2N1Đ',
    'Khám phá di sản thế giới kép Tràng An bằng thuyền nan truyền thống xuôi dòng sông Sào Khê qua các hang động kỳ ảo. Chinh phục gần 500 bậc đá Hang Múa ngắm trọn Tam Cốc và viếng quần thể tâm linh chùa Bái Đính đồ sộ.',
    1890000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Văn Hóa & Di Sản' LIMIT 1)
);

-- 5. Hà Giang
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-HG-001',
    'Hành Trình Đông Bắc: Hà Giang – Đồng Văn – Mã Pí Lèng – Sông Nho Quế 3N2Đ',
    'Chinh phục một trong tứ đại đỉnh đèo hiểm trở bậc nhất Việt Nam - Mã Pí Lèng. Du thuyền trên hẻm vực Tu Sản sâu nhất Đông Nam Á, ngắm sắc hoa tam giác mạch và trải nghiệm cuộc sống bản địa tại Phố Cổ Đồng Văn.',
    3290000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Khám Phá & Trekking' LIMIT 1)
);

-- 6. Thừa Thiên Huế
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-HUE-001',
    'Cố Đô Huế – Dấu Ấn Hoàng Cung & Nghe Ca Huế Trên Sông Hương 2N1Đ',
    'Hành trình trở về miền di sản Cố đô: tham quan Đại Nội Huế, lăng vua Tự Đức và Khải Định tinh xảo. Du thuyền rồng thả hoa đăng và lắng nghe giai điệu ca Huế trữ tình trên dòng sông Hương thơ mộng, thưởng thức ẩm thực cung đình.',
    2350000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Văn Hóa & Di Sản' LIMIT 1)
);

-- 7. Đà Nẵng
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-DN-001',
    'Đà Nẵng – Bà Nà Hills Cầu Vàng – Bán Đảo Sơn Trà 3N2Đ',
    'Trải nghiệm tuyệt vời tại thành phố biển hiện đại: check-in Cầu Vàng vắt ngang mây trời tại Sun World Bà Nà Hills, viếng chùa Linh Ứng Sơn Trà ngắm biển Mỹ Khê và chiêm ngưỡng Cầu Rồng phun lửa, phun nước rực rỡ.',
    3890000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Nghỉ Dưỡng & Sinh Thái' LIMIT 1)
);

-- 8. Quảng Nam
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-QNA-001',
    'Phố Cổ Hội An – Rừng Dừa Bảy Mẫu – Thánh Địa Mỹ Sơn 2N1Đ',
    'Dạo bước phố cổ Hội An rực rỡ sắc đèn lồng hoa đăng, đi thuyền thúng múa chèo điêu luyện tại rừng dừa Bảy Mẫu Cẩm Thanh và chiêm bái quần thể đền tháp Chăm Pa cổ kính huyền bí tại Thánh Địa Mỹ Sơn.',
    2250000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Văn Hóa & Di Sản' LIMIT 1)
);

-- 9. Quảng Bình
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-QB-001',
    'Vương Quốc Hang Động: Động Thiên Đường – Phong Nha – Suối Nước Moọc 3N2Đ',
    'Thám hiểm hoàng cung trong lòng đất - Động Thiên Đường dài nhất châu Á với hệ thống thạch nhũ lộng lẫy triệu năm. Du thuyền thám hiểm sông ngầm Động Phong Nha và chèo kayak tắm suối ngọc tại Suối Nước Moọc.',
    3650000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Khám Phá & Trekking' LIMIT 1)
);

-- 10. Khánh Hòa
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-KH-001',
    'Nha Trang Biển Xanh – Du Thuyền Vịnh Ngắm San Hô & VinWonders 3N2Đ',
    'Kỳ nghỉ biển sôi động tại vịnh Nha Trang: đi tàu cano cao tốc lặn ngắm rạn san hô rực rỡ tại Hòn Mun, thư giãn tắm bùn khoáng nóng thiên nhiên I-Resort và thỏa sức vui chơi tại công viên giải trí biển VinWonders.',
    3450000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Biển Đảo' LIMIT 1)
);

-- 11. Lâm Đồng
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-LD-001',
    'Đà Lạt Thành Phố Ngàn Hoa – Săn Mây Cầu Đất & Chinh Phục Langbiang 3N2Đ',
    'Hòa mình vào không gian lãng mạn cao nguyên: đón bình minh săn biển mây bồng bềnh tại đồi chè Cầu Đất, đi xe jeep chinh phục đỉnh Langbiang ngắm trọn suối Vàng, dạo chợ đêm Đà Lạt và check-in thác Datanla máng trượt xuyên rừng.',
    2890000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Nghỉ Dưỡng & Sinh Thái' LIMIT 1)
);

-- 12. Bình Thuận
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-BT-001',
    'Phan Thiết – Mũi Né: Xe Jeep Check-in Đồi Cát Bay & Bàu Trắng 2N1Đ',
    'Trải nghiệm cảm giác mạnh lái xe địa hình trên đồi cát trắng tinh khôi Bàu Trắng, lội suối Tiên đỏ rực kỳ bí, đón hoàng hôn tại Đồi Cát Bay và tham quan Lâu đài Rượu Vang đẳng cấp quốc tế.',
    1990000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Biển Đảo' LIMIT 1)
);

-- 13. Bà Rịa - Vũng Tàu
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-VT-001',
    'Nghỉ Dưỡng Biển Vũng Tàu – Tượng Chúa Dang Tay & Ngọn Hải Đăng 2N1Đ',
    'Chuyến nghỉ dưỡng cuối tuần thư thái: tắm biển Bãi Sau sóng vỗ êm đềm, leo núi Nhỏ chiêm bái Tượng Chúa Kito Vua ngắm toàn cảnh vịnh biển, ngắm hoàng hôn tại Hải Đăng cổ và thưởng thức bánh khọt Gốc Vú Sữa nức tiếng.',
    1650000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Biển Đảo' LIMIT 1)
);

-- 14. TP. Hồ Chí Minh
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-HCM-001',
    'Sài Gòn Năng Động – City Tour Dinh Độc Lập & Du Thuyền Sông Sài Gòn 1N',
    'Khám phá nhịp sống sôi động của Hòn ngọc Viễn Đông: tham quan Di tích lịch sử Dinh Độc Lập, Nhà thờ Đức Bà, Bưu điện Trung tâm thành phố, ngắm toàn cảnh thành phố từ tòa nhà Landmark 81 và dùng bữa tối trên du thuyền sông Sài Gòn.',
    890000.00,
    1,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Văn Hóa & Di Sản' LIMIT 1)
);

-- 15. Kiên Giang
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-KG-001',
    'Thiên Đường Biển Đảo Phú Quốc – Cáp Treo Hòn Thơm & Grand World 4N3Đ',
    'Chuyến nghỉ dưỡng thiên đường tại Đảo Ngọc: trải nghiệm cáp treo Hòn Thơm vượt biển 3 dây kỷ lục Guiness, lặn biển ngắm san hô 4 đảo bằng cano, xem show nhạc nước thực cảnh Sắc Màu Venice tại thành phố không ngủ Grand World Phú Quốc.',
    4590000.00,
    4,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Biển Đảo' LIMIT 1)
);

-- 16. Cần Thơ
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-CT-001',
    'Miệt Vườn Sông Nước Cần Thơ – Chợ Nổi Cái Răng & Bến Ninh Kiều 2N1Đ',
    'Hòa mình vào văn hóa sông nước Tây Đô: đi xuồng máy đón bình minh mua bán nhộn nhịp tại Chợ Nổi Cái Răng, thưởng thức hủ tiếu pizza độc đáo, dạo bến Ninh Kiều về đêm và hái trái cây ăn tại vườn sinh thái Cồn Sơn.',
    1750000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Nghỉ Dưỡng & Sinh Thái' LIMIT 1)
);

-- 17. An Giang
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-AG-001',
    'An Giang Huyền Bí – Du Ngoạn Rừng Tràm Trà Sư & Miếu Bà Núi Sam 2N1Đ',
    'Khám phá vùng đất Thất Sơn huyền bí: ngồi thuyền tắc ráng lướt trên thảm bèo xanh mướt của Rừng tràm Trà Sư, ngắm chim cò quý hiếm, hành hương chiêm bái Miếu Bà Chúa Xứ Núi Sam linh thiêng và mua sắm tại chợ biên giới Châu Đốc.',
    1850000.00,
    2,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Nghỉ Dưỡng & Sinh Thái' LIMIT 1)
);

-- 18. Phú Yên
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-PY-001',
    'Phú Yên Xứ Nẫu – Gành Đá Đĩa Độc Đáo & Đón Bình Minh Mũi Điện 3N2Đ',
    'Chiêm ngưỡng kỳ quan địa chất hiếm có Gành Đá Đĩa với các cột đá bazan hình lục giác xếp lớp đều tăm tắp, ghé thăm Bãi Xép bối cảnh phim Tôi thấy hoa vàng trên cỏ xanh, đón những tia nắng bình minh đầu tiên của đất liền tại Hải Đăng Mũi Điện.',
    2950000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Biển Đảo' LIMIT 1)
);

-- 19. Bình Định
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-BD-001',
    'Quy Nhơn Biển Nhớ – Thiên Đường Biển Kỳ Co & Eo Gió Hùng Vĩ 3N2Đ',
    'Hành trình khám phá miền biển ngọc Quy Nhơn: đắm mình trong làn nước biển xanh trong vắt hai màu tại bãi tắm Kỳ Co, dạo bước trên cung đường đi bộ ven biển ngoạn mục Eo Gió và chiêm ngưỡng Tháp Đôi kiến trúc Chăm Pa rực rỡ.',
    3190000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Biển Đảo' LIMIT 1)
);

-- 20. Cao Bằng
INSERT INTO tours (tour_code, title, description, price, duration_days, status, category_id)
VALUES (
    'TOUR-CB-001',
    'Khám Phá Non Nước Cao Bằng – Đại Thác Bản Giốc & Động Ngườm Ngao 3N2Đ',
    'Chiêm ngưỡng vẻ đẹp tráng lệ của thác Bản Giốc - ngọn thác tự nhiên lớn thứ 4 thế giới nằm trên đường biên giới quốc gia. Khám phá kiệt tác thiên nhiên động Ngườm Ngao lung linh và dạo bước bên suối Lê Nin trong vắt tại khu di tích Pác Bó.',
    3390000.00,
    3,
    'ACTIVE',
    (SELECT id FROM tour_categories WHERE name = 'Du Lịch Khám Phá & Trekking' LIMIT 1)
);


-- ========================================================
-- 6. TOUR DETAILS (Liên kết Tour với Địa danh Places)
-- ========================================================
INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-QN-001' AND p.name LIKE 'Quảng Ninh%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-LC-001' AND p.name LIKE 'Lào Cai%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-HN-001' AND p.name LIKE 'Hà Nội%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-NB-001' AND p.name LIKE 'Ninh Bình%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-HG-001' AND p.name LIKE 'Hà Giang%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-HUE-001' AND p.name LIKE 'Thừa Thiên Huế%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-DN-001' AND p.name LIKE 'Đà Nẵng%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-QNA-001' AND p.name LIKE 'Quảng Nam%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-QB-001' AND p.name LIKE 'Quảng Bình%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-KH-001' AND p.name LIKE 'Khánh Hòa%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-LD-001' AND p.name LIKE 'Lâm Đồng%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-BT-001' AND p.name LIKE 'Bình Thuận%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-VT-001' AND p.name LIKE 'Bà Rịa - Vũng Tàu%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-HCM-001' AND p.name LIKE 'TP. Hồ Chí Minh%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-KG-001' AND p.name LIKE 'Kiên Giang%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-CT-001' AND p.name LIKE 'Cần Thơ%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-AG-001' AND p.name LIKE 'An Giang%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-PY-001' AND p.name LIKE 'Phú Yên%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-BD-001' AND p.name LIKE 'Bình Định%';

INSERT INTO tour_details (tour_id, place_id, display_order)
SELECT t.id, p.id, 1 FROM tours t, places p WHERE t.tour_code = 'TOUR-CB-001' AND p.name LIKE 'Cao Bằng%';


-- ========================================================
-- 7. TOUR IMAGES (Hình ảnh chất lượng cao cho từng Tour)
-- ========================================================

-- ========================================================
-- 1. Hạ Long
-- TOUR-QN-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1643029891412-92f9a81a8c16?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-QN-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1761127138372-cad230082b19?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-QN-001';

-- ========================================================
-- 2. Sa Pa
-- TOUR-LC-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1741319262968-442c9efd49c7?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-LC-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1643171916755-02c26a606f70?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-LC-001';

-- ========================================================
-- 3. Hà Nội
-- TOUR-HN-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1699571182671-02a7bf75475d?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HN-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1689080541115-5acffbf0a083?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HN-001';

-- ========================================================
-- 4. Ninh Bình
-- TOUR-NB-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1778394859134-0e3e4a138973?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-NB-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1775119856738-73551272909a?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-NB-001';


-- ========================================================
-- 5. Hà Giang
-- TOUR-HG-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1657445449727-017d2f9f44e7?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HG-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1462688681110-15bc88b1497c?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HG-001';
-- ========================================================
-- 6. Huế
-- TOUR-HUE-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1758782964262-0ec1970fb945?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HUE-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1748150488668-f05376207e50?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HUE-001';


-- ========================================================
-- 7. Đà Nẵng
-- TOUR-DN-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1750511232590-b76e256b006f?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-DN-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1784819295651-eea4a8202ea7?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-DN-001';


-- ========================================================
-- 8. Hội An
-- TOUR-QNA-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1714073619284-b71674885558?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-QNA-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1729063813164-3c904b64ac10?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-QNA-001';


-- ========================================================
-- 9. Quảng Bình
-- TOUR-QB-001
-- Phong Nha / Quảng Bình
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1758298135039-d57e95e53442?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-QB-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1758298134993-743b156eb23a?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-QB-001';


-- ========================================================
-- 10. Nha Trang
-- TOUR-KH-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1773209030577-1b8b38c90407?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-KH-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1533002832-1721d16b4bb9?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-KH-001';


-- ========================================================
-- 11. Đà Lạt
-- TOUR-LD-001
-- ========================================================
INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1678099006439-dba9e4d3f9f5?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-LD-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1626667973496-73be1fc96390?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-LD-001';


-- ========================================================
-- 12. Bình Thuận / Mũi Né
-- TOUR-BT-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1759223274782-78dff0920242?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-BT-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1582230708027-7d7feb36fcc7?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-BT-001';


-- ========================================================
-- 13. Vũng Tàu
-- TOUR-VT-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1674240587643-4b261f0dceb6?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-VT-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1689289270800-cc53caf13a9e?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-VT-001';


-- ========================================================
-- 14. TP. Hồ Chí Minh
-- TOUR-HCM-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1669161285776-794d73bf481e?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HCM-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1714013582481-55b134dccd72?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-HCM-001';


-- ========================================================
-- 15. Phú Quốc
-- TOUR-KG-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1598552506011-1f4ed1061eb3?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-KG-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1767553705103-eabee900486e?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-KG-001';


-- ========================================================
-- 16. Cần Thơ
-- TOUR-CT-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1560940318-f1fe50ed8412?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-CT-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1707235163469-77a956351b02?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-CT-001';


-- ========================================================
-- 17. An Giang
-- TOUR-AG-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1606302128352-59e32eafa4fe?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-AG-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1771612649401-adb34bd9263f?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-AG-001';


-- ========================================================
-- 18. Phú Yên
-- TOUR-PY-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1724902830721-6ee2cf8c1f10?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-PY-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1684087599987-7ba8b208a35c?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-PY-001';


-- ========================================================
-- 19. Bình Định / Quy Nhơn
-- TOUR-BD-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1679108230114-cacd55ca27da?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-BD-001';

-- Quy Nhơn coastal landscape
INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1679108230114-cacd55ca27da?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-BD-001';


-- ========================================================
-- 20. Cao Bằng
-- TOUR-CB-001
-- ========================================================

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1778381463737-97eb08bd6c17?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-CB-001';

INSERT INTO tour_images (tour_id, image_url)
SELECT id,
       'https://images.unsplash.com/photo-1772165009296-2e86e417d62d?auto=format&fit=crop&w=1200&q=80'
FROM tours
WHERE tour_code = 'TOUR-CB-001';

-- ========================================================
-- 8. TOUR DEPARTURES (Lịch khởi hành thực tế cho các tour)
-- ========================================================
-- Khởi hành Tour 1 (Hạ Long)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 25, '2026-10-15 08:00:00', '2026-10-17 17:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-QN-001';

INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 25, '2026-10-25 08:00:00', '2026-10-27 17:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-QN-001';

-- Khởi hành Tour 2 (Sa Pa)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 30, '2026-10-18 07:00:00', '2026-10-19 19:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-LC-001';

INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 30, '2026-11-05 07:00:00', '2026-11-06 19:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-LC-001';

-- Khởi hành Tour 3 (Hà Nội)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 20, '2026-10-12 08:00:00', '2026-10-12 17:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-HN-001';

-- Khởi hành Tour 4 (Ninh Bình)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 25, '2026-10-20 07:30:00', '2026-10-21 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-NB-001';

-- Khởi hành Tour 5 (Hà Giang)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 20, '2026-10-28 06:30:00', '2026-10-30 19:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-HG-001';

-- Khởi hành Tour 6 (Huế)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 25, '2026-10-16 08:00:00', '2026-10-17 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-HUE-001';

-- Khởi hành Tour 7 (Đà Nẵng)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 30, '2026-10-22 08:00:00', '2026-10-24 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-DN-001';

INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 30, '2026-11-10 08:00:00', '2026-11-12 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-DN-001';

-- Khởi hành Tour 8 (Hội An)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 25, '2026-10-19 08:30:00', '2026-10-20 17:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-QNA-001';

-- Khởi hành Tour 9 (Quảng Bình)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 20, '2026-10-24 07:00:00', '2026-10-26 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-QB-001';

-- Khởi hành Tour 10 (Nha Trang)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 30, '2026-10-17 08:00:00', '2026-10-19 17:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-KH-001';

-- Khởi hành Tour 11 (Đà Lạt)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 30, '2026-10-23 07:00:00', '2026-10-25 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-LD-001';

-- Khởi hành Tour 12 (Bình Thuận)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 25, '2026-10-20 06:30:00', '2026-10-21 17:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-BT-001';

-- Khởi hành Tour 13 (Vũng Tàu)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 35, '2026-10-14 07:00:00', '2026-10-15 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-VT-001';

-- Khởi hành Tour 14 (TP. Hồ Chí Minh)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 25, '2026-10-11 08:00:00', '2026-10-11 21:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-HCM-001';

-- Khởi hành Tour 15 (Phú Quốc)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 30, '2026-10-26 08:30:00', '2026-10-29 16:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-KG-001';

INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.nam@tourbooking.vn' LIMIT 1), 30, '2026-11-15 08:30:00', '2026-11-18 16:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-KG-001';

-- Khởi hành Tour 16 (Cần Thơ)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.tuan@tourbooking.vn' LIMIT 1), 25, '2026-10-17 07:00:00', '2026-10-18 17:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-CT-001';

-- Khởi hành Tour 17 (An Giang)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.tuan@tourbooking.vn' LIMIT 1), 25, '2026-10-24 06:30:00', '2026-10-25 17:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-AG-001';

-- Khởi hành Tour 18 (Phú Yên)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 25, '2026-10-21 07:30:00', '2026-10-23 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-PY-001';

-- Khởi hành Tour 19 (Quy Nhơn)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.ha@tourbooking.vn' LIMIT 1), 25, '2026-10-27 07:30:00', '2026-10-29 18:00:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-BD-001';

-- Khởi hành Tour 20 (Cao Bằng)
INSERT INTO tour_departures (tour_id, tour_guide_id, capacity, start_at, end_at, status)
SELECT t.id, (SELECT id FROM users WHERE email = 'guide.hung@tourbooking.vn' LIMIT 1), 20, '2026-10-29 06:00:00', '2026-10-31 18:30:00', 'OPEN'
FROM tours t WHERE t.tour_code = 'TOUR-CB-001';


-- ========================================================
-- 9. PROMOTIONS (Khuyến mãi theo mùa)
-- ========================================================
INSERT INTO promotions (season_id, tour_id, discount_percent)
SELECT 
    (SELECT id FROM seasons WHERE name = 'Mùa Thu - Mùa Vàng & Săn Mây' LIMIT 1),
    t.id,
    15.00
FROM tours t WHERE t.tour_code IN ('TOUR-QN-001', 'TOUR-LC-001', 'TOUR-HG-001', 'TOUR-DN-001', 'TOUR-KG-001')
AND NOT EXISTS (
    SELECT 1 FROM promotions p 
    WHERE p.season_id = (SELECT id FROM seasons WHERE name = 'Mùa Thu - Mùa Vàng & Săn Mây' LIMIT 1)
    AND p.tour_id = t.id
);

INSERT INTO promotions (season_id, tour_id, discount_percent)
SELECT 
    (SELECT id FROM seasons WHERE name = 'Mùa Đông - Nghỉ Dưỡng Sương Mờ' LIMIT 1),
    t.id,
    20.00
FROM tours t WHERE t.tour_code IN ('TOUR-LD-001', 'TOUR-CB-001', 'TOUR-NB-001')
AND NOT EXISTS (
    SELECT 1 FROM promotions p 
    WHERE p.season_id = (SELECT id FROM seasons WHERE name = 'Mùa Đông - Nghỉ Dưỡng Sương Mờ' LIMIT 1)
    AND p.tour_id = t.id
);
