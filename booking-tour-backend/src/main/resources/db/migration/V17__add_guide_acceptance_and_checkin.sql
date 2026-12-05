-- ========================================================
-- V16: Add Tour Acceptance and Passenger Check-in Features
-- ========================================================

-- 1. Thêm trạng thái nhận tour và lý do từ chối vào bảng tour_departures
ALTER TABLE tour_departures
    ADD COLUMN assignment_status VARCHAR(20) NOT NULL DEFAULT 'ACCEPTED',
    ADD COLUMN rejection_reason TEXT NULL,
    ADD COLUMN responded_at TIMESTAMP NULL;

-- 2. Thêm các trường điểm danh hành khách vào bảng bookings
ALTER TABLE bookings
    ADD COLUMN is_checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN checked_in_at TIMESTAMP NULL,
    ADD COLUMN checkin_note VARCHAR(255) NULL;