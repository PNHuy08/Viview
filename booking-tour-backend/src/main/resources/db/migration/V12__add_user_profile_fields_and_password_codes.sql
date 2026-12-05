-- ========================================
-- V12: Add user profile fields and password codes
-- ========================================

ALTER TABLE users
    ADD COLUMN date_of_birth DATE NULL,
    ADD COLUMN gender        VARCHAR(10) NULL,
    ADD COLUMN personal_id   VARCHAR(20) NULL,
    ADD COLUMN picture       VARCHAR(500) NULL,
    ADD CONSTRAINT uq_users_personal_id UNIQUE (personal_id);

CREATE TABLE password_change_codes (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    code_hash       VARCHAR(64) NOT NULL,
    expires_at      TIMESTAMP NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    failed_attempts INT NOT NULL DEFAULT 0,
    is_used         BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_password_change_codes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_password_change_codes_user ON password_change_codes (user_id);
