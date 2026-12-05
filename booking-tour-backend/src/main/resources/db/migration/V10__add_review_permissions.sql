-- ========================================
-- V10: Add explicit Review permissions and role assignments
-- ========================================

INSERT INTO permissions (name, description)
SELECT permission_name, permission_description
FROM (
    SELECT 'REVIEW_VIEW' permission_name, 'View reviews' permission_description UNION ALL
    SELECT 'REVIEW_CREATE_OWN', 'Create own reviews' UNION ALL
    SELECT 'REVIEW_CREATE', 'Create reviews from management context' UNION ALL
    SELECT 'REVIEW_MODERATE', 'Moderate review status' UNION ALL
    SELECT 'REVIEW_DELETE', 'Delete reviews'
) permissions_seed
WHERE NOT EXISTS (
    SELECT 1
    FROM permissions existing
    WHERE existing.name = permissions_seed.permission_name
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT ur.id, permission.id
FROM user_roles ur
CROSS JOIN permissions permission
WHERE ur.name = 'CUSTOMER'
  AND permission.name IN (
      'REVIEW_VIEW',
      'REVIEW_CREATE_OWN'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM role_permissions existing
      WHERE existing.role_id = ur.id
        AND existing.permission_id = permission.id
  );

INSERT INTO role_permissions (role_id, permission_id)
SELECT ur.id, permission.id
FROM user_roles ur
CROSS JOIN permissions permission
WHERE ur.name = 'TOUR_MANAGER'
  AND permission.name IN (
      'REVIEW_VIEW',
      'REVIEW_CREATE',
      'REVIEW_MODERATE',
      'REVIEW_DELETE'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM role_permissions existing
      WHERE existing.role_id = ur.id
        AND existing.permission_id = permission.id
  );
