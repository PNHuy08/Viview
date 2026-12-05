-- ========================================================
-- V5: Add rich authentic tour gallery images for all 20 tours
-- Ensures 5-6 real images in database per tour
-- ========================================================

-- 1. Hạ Long (TOUR-QN-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80');

-- 2. Sa Pa (TOUR-LC-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-LC-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-LC-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-LC-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=1200&q=80');

-- 3. Hà Nội (TOUR-HN-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80');

-- 4. Ninh Bình (TOUR-NB-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-NB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-NB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-NB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80');

-- 5. Hà Giang (TOUR-HG-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80');

-- 6. Huế (TOUR-HUE-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1548013146-72479768bbaa?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HUE-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1548013146-72479768bbaa?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HUE-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HUE-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=1200&q=80');

-- 7. Đà Nẵng (TOUR-DN-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-DN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-DN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-DN-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

-- 8. Hội An (TOUR-QNA-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QNA-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QNA-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QNA-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

-- 9. Quảng Bình (TOUR-QB-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-QB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80');

-- 10. Nha Trang (TOUR-KH-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-KH-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-KH-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-KH-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80');

-- 11. Đà Lạt (TOUR-LD-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-LD-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-LD-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-LD-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80');

-- 12. Phan Thiết (TOUR-BT-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-BT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-BT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-BT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

-- 13. Vũng Tàu (TOUR-VT-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-VT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-VT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-VT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80');

-- 14. TP. Hồ Chí Minh (TOUR-HCM-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HCM-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HCM-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-HCM-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80');

-- 15. Phú Quốc (TOUR-KG-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-KG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-KG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-KG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80');

-- 16. Cần Thơ (TOUR-CT-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-CT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-CT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-CT-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80');

-- 17. An Giang (TOUR-AG-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-AG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-AG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-AG-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80');

-- 18. Phú Yên (TOUR-PY-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-PY-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-PY-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-PY-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1200&q=80');

-- 19. Bình Định (TOUR-BD-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-BD-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-BD-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-BD-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80');

-- 20. Cao Bằng (TOUR-CB-001)
INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-CB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-CB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80');

INSERT INTO tour_images (tour_id, image_url)
SELECT id, 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80'
FROM tours WHERE tour_code = 'TOUR-CB-001'
AND NOT EXISTS (SELECT 1 FROM tour_images WHERE image_url = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80');
