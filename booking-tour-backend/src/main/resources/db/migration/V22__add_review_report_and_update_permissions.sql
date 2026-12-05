-- ==========================================================
-- V22: Add Review Report fields and reconfigure review permissions
-- ==========================================================

-- 1. Thêm các cột phục vụ luồng Báo cáo vi phạm (Review Report) vào bảng reviews
ALTER TABLE reviews
    ADD COLUMN is_reported BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN report_reason VARCHAR(500) NULL,
    ADD COLUMN reported_by INT NULL,
    ADD COLUMN reported_at DATETIME NULL;

ALTER TABLE reviews
    ADD CONSTRAINT fk_reviews_reported_by
    FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE SET NULL;

-- 2. Thêm quyền REVIEW_REPORT vào bảng permissions
INSERT INTO permissions (name, description)
SELECT 'REVIEW_REPORT', 'Report violating reviews'
WHERE NOT EXISTS (
    SELECT 1 FROM permissions WHERE name = 'REVIEW_REPORT'
);

-- 3. Cập nhật phân quyền cho Role TOUR_MANAGER:
-- - Thêm quyền REVIEW_REPORT
-- - Thu hồi quyền REVIEW_MODERATE và REVIEW_DELETE
INSERT INTO role_permissions (role_id, permission_id)
SELECT ur.id, p.id
FROM user_roles ur
CROSS JOIN permissions p
WHERE ur.name = 'TOUR_MANAGER'
  AND p.name = 'REVIEW_REPORT'
  AND NOT EXISTS (
      SELECT 1 FROM role_permissions existing
      WHERE existing.role_id = ur.id AND existing.permission_id = p.id
  );

DELETE rp
FROM role_permissions rp
JOIN user_roles ur ON rp.role_id = ur.id
JOIN permissions p ON rp.permission_id = p.id
WHERE ur.name = 'TOUR_MANAGER'
  AND p.name IN ('REVIEW_MODERATE', 'REVIEW_DELETE');

-- 4. Đảm bảo Role ADMIN có đầy đủ toàn quyền quản lý review
INSERT INTO role_permissions (role_id, permission_id)
SELECT ur.id, p.id
FROM user_roles ur
CROSS JOIN permissions p
WHERE ur.name = 'ADMIN'
  AND p.name IN (
      'REVIEW_VIEW',
      'REVIEW_CREATE',
      'REVIEW_MODERATE',
      'REVIEW_DELETE'
  )
  AND NOT EXISTS (
      SELECT 1 FROM role_permissions existing
      WHERE existing.role_id = ur.id AND existing.permission_id = p.id
  );
