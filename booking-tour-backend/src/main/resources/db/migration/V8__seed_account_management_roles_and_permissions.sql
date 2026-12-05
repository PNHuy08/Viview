INSERT INTO user_roles (name)
SELECT role_name FROM (
    SELECT 'ADMIN' AS role_name UNION ALL
    SELECT 'TOUR_GUIDE' UNION ALL
    SELECT 'TOUR_MANAGER'
) roles
WHERE NOT EXISTS (SELECT 1 FROM user_roles existing WHERE existing.name = roles.role_name);

INSERT INTO permissions (name, description)
SELECT permission_name, permission_description FROM (
    SELECT 'USERS_VIEW' permission_name, 'View users' permission_description UNION ALL
    SELECT 'USERS_CREATE', 'Create users' UNION ALL SELECT 'USERS_UPDATE', 'Update users' UNION ALL SELECT 'USERS_DELETE', 'Delete users' UNION ALL
    SELECT 'TOURS_VIEW', 'View tours' UNION ALL SELECT 'TOURS_CREATE', 'Create tours' UNION ALL SELECT 'TOURS_UPDATE', 'Update tours' UNION ALL SELECT 'TOURS_DELETE', 'Delete tours' UNION ALL
    SELECT 'CATEGORIES_VIEW', 'View categories' UNION ALL SELECT 'CATEGORIES_CREATE', 'Create categories' UNION ALL SELECT 'CATEGORIES_UPDATE', 'Update categories' UNION ALL SELECT 'CATEGORIES_DELETE', 'Delete categories' UNION ALL
    SELECT 'DEPARTURES_VIEW', 'View departures' UNION ALL SELECT 'DEPARTURES_CREATE', 'Create departures' UNION ALL SELECT 'DEPARTURES_UPDATE', 'Update departures' UNION ALL SELECT 'DEPARTURES_DELETE', 'Delete departures' UNION ALL
    SELECT 'BOOKINGS_VIEW', 'View bookings' UNION ALL SELECT 'BOOKINGS_CREATE', 'Create bookings' UNION ALL SELECT 'BOOKINGS_UPDATE', 'Update bookings' UNION ALL SELECT 'BOOKINGS_DELETE', 'Delete bookings' UNION ALL
    SELECT 'BILLS_VIEW', 'View bills' UNION ALL SELECT 'BILLS_CREATE', 'Create bills' UNION ALL SELECT 'BILLS_UPDATE', 'Update bills' UNION ALL SELECT 'BILLS_DELETE', 'Delete bills' UNION ALL
    SELECT 'PAYMENTS_VIEW', 'View payments' UNION ALL SELECT 'PAYMENTS_CREATE', 'Create payments' UNION ALL SELECT 'PAYMENTS_UPDATE', 'Update payments' UNION ALL SELECT 'PAYMENTS_DELETE', 'Delete payments' UNION ALL
    SELECT 'REVIEWS_VIEW', 'View reviews' UNION ALL SELECT 'REVIEWS_CREATE', 'Create reviews' UNION ALL SELECT 'REVIEWS_UPDATE', 'Update reviews' UNION ALL SELECT 'REVIEWS_DELETE', 'Delete reviews' UNION ALL
    SELECT 'NOTIFICATIONS_VIEW', 'View notifications' UNION ALL SELECT 'NOTIFICATIONS_CREATE', 'Create notifications' UNION ALL SELECT 'NOTIFICATIONS_UPDATE', 'Update notifications' UNION ALL SELECT 'NOTIFICATIONS_DELETE', 'Delete notifications' UNION ALL
    SELECT 'PLACES_VIEW', 'View places' UNION ALL SELECT 'PLACES_CREATE', 'Create places' UNION ALL SELECT 'PLACES_UPDATE', 'Update places' UNION ALL SELECT 'PLACES_DELETE', 'Delete places' UNION ALL
    SELECT 'ROLES_VIEW', 'View roles' UNION ALL SELECT 'ROLES_UPDATE', 'Update role permissions'
) permissions_seed
WHERE NOT EXISTS (SELECT 1 FROM permissions existing WHERE existing.name = permissions_seed.permission_name);

INSERT INTO role_permissions (role_id, permission_id)
SELECT ur.id, permission.id
FROM user_roles ur CROSS JOIN permissions permission
WHERE ur.name = 'ADMIN'
  AND NOT EXISTS (
      SELECT 1 FROM role_permissions existing
      WHERE existing.role_id = ur.id AND existing.permission_id = permission.id
  );
