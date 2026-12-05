package com.tourbooking.shared.exception;

public class PasswordConfirmationMismatchException extends RuntimeException {

    public PasswordConfirmationMismatchException() {
        super("Mật khẩu xác nhận không khớp");
    }
}