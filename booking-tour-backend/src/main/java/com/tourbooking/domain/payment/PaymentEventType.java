package com.tourbooking.domain.payment;

public enum PaymentEventType {
    SUCCEEDED,   // trả tiền xong
    FAILED,      // hết hạn / thất bại
    EXPIRED,
    OTHER        // các event khác Stripe gửi
}
