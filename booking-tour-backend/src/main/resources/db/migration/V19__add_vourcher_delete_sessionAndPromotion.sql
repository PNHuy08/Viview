-- DROP TABLE IF EXISTS promotions;
-- DROP TABLE IF EXISTS seasons;

-- Chạy lại nhiều lần: bảng con xóa trước, bảng cha xóa sau
DROP TABLE IF EXISTS voucher_usages;
DROP TABLE IF EXISTS vouchers;

CREATE TABLE vouchers (
                          id               INT           NOT NULL AUTO_INCREMENT,
                          voucher_code     VARCHAR(50)   NOT NULL,
                          tour_id          INT           NOT NULL,
                          voucher_type     VARCHAR(20)   NOT NULL DEFAULT 'PERCENTAGE' COMMENT 'PERCENTAGE | FIXED_AMOUNT',
                          discount_value   DECIMAL(12,2) NOT NULL COMMENT 'PERCENTAGE: 15 = 15%. FIXED_AMOUNT: số tiền giảm (VND)',
                          max_discount     DECIMAL(12,2) NULL COMMENT 'Giảm tối đa (chỉ có ý nghĩa với PERCENTAGE)',
                          min_order_amount DECIMAL(12,2) NULL COMMENT 'Đơn tối thiểu để áp dụng',
                          valid_from       DATETIME      NOT NULL,
                          valid_to         DATETIME      NOT NULL,
                          usage_limit      INT           NULL COMMENT 'NULL = không giới hạn',
                          used_count       INT           NOT NULL DEFAULT 0,
                          is_active        TINYINT(1)    NOT NULL DEFAULT 1,
                          created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
                          updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,

                          PRIMARY KEY (id),
                          UNIQUE KEY uk_vouchers_code (voucher_code),
                          KEY idx_vouchers_tour_id (tour_id),

                          CONSTRAINT fk_vouchers_tour
                              FOREIGN KEY (tour_id) REFERENCES tours (id),

                          CONSTRAINT chk_vouchers_type
                              CHECK (voucher_type IN ('PERCENTAGE', 'FIXED_AMOUNT')),
                          CONSTRAINT chk_vouchers_value
                              CHECK (
                                  (voucher_type = 'PERCENTAGE'   AND discount_value > 0 AND discount_value <= 100)
                                      OR
                                  (voucher_type = 'FIXED_AMOUNT' AND discount_value > 0)
                                  ),
                          CONSTRAINT chk_vouchers_dates
                              CHECK (valid_to > valid_from),
                          CONSTRAINT chk_vouchers_usage
                              CHECK (used_count >= 0 AND (usage_limit IS NULL OR used_count <= usage_limit))
);

CREATE TABLE voucher_usages (
                                id              BIGINT        NOT NULL AUTO_INCREMENT,
                                voucher_id      INT           NOT NULL,
                                user_id         INT           NOT NULL,
                                booking_id      INT           NOT NULL,
                                discount_amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền đã giảm cho booking này',
                                used_at         TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                PRIMARY KEY (id),
                                UNIQUE KEY uk_voucher_user (voucher_id, user_id),   -- mỗi user dùng 1 voucher tối đa 1 lần
                                KEY idx_vu_user (user_id),

                                CONSTRAINT fk_vu_voucher FOREIGN KEY (voucher_id) REFERENCES vouchers (id),
                                CONSTRAINT fk_vu_user    FOREIGN KEY (user_id)    REFERENCES users (id),
                                CONSTRAINT fk_vu_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
                                CONSTRAINT chk_vu_discount CHECK (discount_amount >= 0)
);