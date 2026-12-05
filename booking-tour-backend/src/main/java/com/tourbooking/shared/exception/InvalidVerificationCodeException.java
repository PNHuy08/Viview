package com.tourbooking.shared.exception;

public class InvalidVerificationCodeException extends RuntimeException {
    public InvalidVerificationCodeException() {
        // Deliberately generic: don't reveal whether the code was wrong, expired, used, or locked.
        super("Mã xác thực không đúng hoặc đã hết hạn");
    }
}
