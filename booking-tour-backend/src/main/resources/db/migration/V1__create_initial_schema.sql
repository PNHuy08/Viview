-- ========================================
-- V1: Initial schema
-- Flyway migration for MySQL
-- ========================================

-- ========================================
-- ROLE
-- ========================================
CREATE TABLE user_roles (
    id      INT AUTO_INCREMENT PRIMARY KEY,
    name    VARCHAR(100) NOT NULL,
    CONSTRAINT uq_user_roles_name UNIQUE (name)
);

-- ========================================
-- PERMISSION
-- ========================================
CREATE TABLE permissions (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL, -- Create, Read, Update, Delete
    description VARCHAR(255),
    CONSTRAINT uq_permissions_name UNIQUE (name)
);

-- ========================================
-- USER
-- ========================================
CREATE TABLE users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    role_id       INT NOT NULL,
    full_name     VARCHAR(255) NOT NULL,
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone         VARCHAR(20),
    address       VARCHAR(255),
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES user_roles (id)
);

-- ========================================
-- REFRESH TOKEN
-- ========================================
CREATE TABLE refresh_tokens (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT NOT NULL,
    refresh_token  VARCHAR(255) NOT NULL,
    expires_at     TIMESTAMP NOT NULL,
    created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at     TIMESTAMP NULL,
    CONSTRAINT uq_refresh_tokens_user UNIQUE (user_id),
    CONSTRAINT uq_refresh_tokens_token UNIQUE (refresh_token),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users (id)
);

-- ========================================
-- ROLE PERMISSION
-- ========================================
CREATE TABLE role_permissions (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    role_id       INT NOT NULL,
    permission_id INT NOT NULL,
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES user_roles (id),
    CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions (id)
);

-- ========================================
-- CATEGORY
-- ========================================
CREATE TABLE tour_categories (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    CONSTRAINT uq_tour_categories_name UNIQUE (name)
);

-- ========================================
-- TOUR
-- ========================================
CREATE TABLE tours (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    tour_code     VARCHAR(50) NOT NULL,
    title         VARCHAR(255) NOT NULL,
    description   TEXT,
    price         DECIMAL(12,2),
    duration_days INT,
    status        VARCHAR(30) NOT NULL, -- draft, active, inactive, canceled
    created_at    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    category_id   INT NOT NULL,
    CONSTRAINT uq_tours_code UNIQUE (tour_code),
    CONSTRAINT fk_tours_category FOREIGN KEY (category_id) REFERENCES tour_categories (id)
);

-- ========================================
-- SEASON
-- ========================================
CREATE TABLE seasons (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    start_month INT NOT NULL,
    start_day   INT NOT NULL,
    end_month   INT NOT NULL,
    end_day     INT NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_seasons_name UNIQUE (name)
);

-- ========================================
-- PROMOTION
-- ========================================
CREATE TABLE promotions (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    season_id        INT NOT NULL,
    tour_id          INT NOT NULL,
    discount_percent DECIMAL(5,2) NOT NULL,
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_promotions_season_tour UNIQUE (season_id, tour_id),
    CONSTRAINT fk_promotions_season FOREIGN KEY (season_id) REFERENCES seasons (id),
    CONSTRAINT fk_promotions_tour FOREIGN KEY (tour_id) REFERENCES tours (id)
);

-- ========================================
-- PLACE
-- ========================================
CREATE TABLE places (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description TEXT
);

-- ========================================
-- TOUR DETAIL
-- ========================================
CREATE TABLE tour_details (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    tour_id       INT NOT NULL,
    place_id      INT NOT NULL,
    display_order INT NOT NULL,
    CONSTRAINT uq_tour_details_tour_order UNIQUE (tour_id, display_order),
    CONSTRAINT fk_tour_details_tour FOREIGN KEY (tour_id) REFERENCES tours (id),
    CONSTRAINT fk_tour_details_place FOREIGN KEY (place_id) REFERENCES places (id)
);

-- ========================================
-- TOUR DEPARTURE
-- ========================================
CREATE TABLE tour_departures (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    tour_id       INT NOT NULL,
    tour_guide_id INT NOT NULL,
    capacity      INT NOT NULL,
    start_at      TIMESTAMP NOT NULL,
    end_at        TIMESTAMP NOT NULL,
    status        VARCHAR(30) NOT NULL, -- open, in_progress, ended, canceled
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tour_departures_tour FOREIGN KEY (tour_id) REFERENCES tours (id),
    CONSTRAINT fk_tour_departures_guide FOREIGN KEY (tour_guide_id) REFERENCES users (id)
);

-- ========================================
-- BOOKING
-- ========================================
CREATE TABLE bookings (
    id                 INT AUTO_INCREMENT PRIMARY KEY,
    user_id            INT NOT NULL,
    tour_departure_id  INT NOT NULL,
    booked_at          TIMESTAMP NOT NULL,
    child_quantity     INT NOT NULL,
    ticket_quantity    INT NOT NULL,
    total_price        DECIMAL(12,2) NOT NULL,
    status             VARCHAR(30) NOT NULL, -- pending_payment, confirmed, canceled, completed
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_bookings_tour_departure FOREIGN KEY (tour_departure_id) REFERENCES tour_departures (id)
);

-- ========================================
-- REVIEW
-- ========================================
CREATE TABLE reviews (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    user_id    INT NOT NULL,
    tour_id    INT NOT NULL,
    content    TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL,
    rating     INT NOT NULL,
    CONSTRAINT uq_reviews_booking UNIQUE (booking_id),
    CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_reviews_tour FOREIGN KEY (tour_id) REFERENCES tours (id)
);

-- ========================================
-- IMAGE
-- ========================================
CREATE TABLE tour_images (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    tour_id   INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    CONSTRAINT fk_tour_images_tour FOREIGN KEY (tour_id) REFERENCES tours (id)
);

-- ========================================
-- BILL
-- ========================================
CREATE TABLE bills (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    amount     DECIMAL(12,2),
    CONSTRAINT uq_bills_booking UNIQUE (booking_id),
    CONSTRAINT fk_bills_booking FOREIGN KEY (booking_id) REFERENCES bookings (id)
);

-- ========================================
-- PAYMENT
-- ========================================
CREATE TABLE payments (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    bill_id           INT NOT NULL,
    amount            DECIMAL(12,2) NOT NULL,
    transaction_code   VARCHAR(100),
    status            VARCHAR(30) NOT NULL, -- pending, paid, failed, refunded, canceled
    payment_method    VARCHAR(50),
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paid_at           TIMESTAMP NULL,
    CONSTRAINT uq_payments_transaction_code UNIQUE (transaction_code),
    CONSTRAINT fk_payments_bill FOREIGN KEY (bill_id) REFERENCES bills (id)
);

-- ========================================
-- NOTIFICATION
-- ========================================
CREATE TABLE notifications (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    booking_id INT NOT NULL,
    title      VARCHAR(255) NOT NULL,
    content    TEXT NOT NULL,
    is_read    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_notifications_booking FOREIGN KEY (booking_id) REFERENCES bookings (id)
);

-- ========================================
-- AUDIT LOG
-- ========================================
CREATE TABLE audit_logs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id   INT,
    result      VARCHAR(50),
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES users (id)
);

-- ========================================
-- SYSTEM SETTING
-- ========================================
CREATE TABLE system_settings (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    setting_key   VARCHAR(100) NOT NULL,
    setting_value TEXT,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by    INT NOT NULL,
    CONSTRAINT uq_system_settings_key UNIQUE (setting_key),
    CONSTRAINT fk_system_settings_user FOREIGN KEY (updated_by) REFERENCES users (id)
);

-- ========================================
-- INDEXES for common foreign keys (not auto-created by MySQL for lookups)
-- ========================================
CREATE INDEX idx_bookings_user ON bookings (user_id);
CREATE INDEX idx_bookings_tour_departure ON bookings (tour_departure_id);
CREATE INDEX idx_tour_departures_tour ON tour_departures (tour_id);
CREATE INDEX idx_tour_departures_guide ON tour_departures (tour_guide_id);
CREATE INDEX idx_reviews_user ON reviews (user_id);
CREATE INDEX idx_reviews_tour ON reviews (tour_id);
CREATE INDEX idx_notifications_user ON notifications (user_id);
CREATE INDEX idx_notifications_booking ON notifications (booking_id);
CREATE INDEX idx_audit_logs_user ON audit_logs (user_id);
CREATE INDEX idx_payments_bill ON payments (bill_id);
CREATE INDEX idx_role_permissions_role ON role_permissions (role_id);
CREATE INDEX idx_role_permissions_permission ON role_permissions (permission_id);
