-- ========================================
-- V9: Add ownership-specific booking and payment permissions
-- ========================================

INSERT INTO permissions (name, description)
SELECT permission_name, permission_description
FROM (
    SELECT 'BOOKING_CREATE' permission_name, 'Create bookings' permission_description UNION ALL
    SELECT 'BOOKING_VIEW_OWN', 'View own bookings' UNION ALL
    SELECT 'BOOKING_CANCEL_OWN', 'Cancel own bookings' UNION ALL
    SELECT 'BOOKING_VIEW_ALL', 'View all bookings' UNION ALL
    SELECT 'BOOKING_CANCEL_ALL', 'Cancel all bookings' UNION ALL
    SELECT 'PAYMENT_CREATE_OWN', 'Create payments for own bookings' UNION ALL
    SELECT 'PAYMENT_VIEW_OWN', 'View payments for own bookings' UNION ALL
    SELECT 'PAYMENT_REFUND_OWN', 'Refund payments for own bookings'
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
      'BOOKING_CREATE',
      'BOOKING_VIEW_OWN',
      'BOOKING_CANCEL_OWN',
      'PAYMENT_CREATE_OWN',
      'PAYMENT_VIEW_OWN',
      'PAYMENT_REFUND_OWN'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM role_permissions existing
      WHERE existing.role_id = ur.id
        AND existing.permission_id = permission.id
  );
