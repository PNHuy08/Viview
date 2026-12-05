package com.tourbooking.shared.exception;

public class VerificationCodeTooSoonException extends RuntimeException {
    public VerificationCodeTooSoonException() {
        super("Vui lòng chờ một lát trước khi yêu cầu mã xác thực mới");
    }
}
