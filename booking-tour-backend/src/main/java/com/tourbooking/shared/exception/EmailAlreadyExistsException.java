package com.tourbooking.shared.exception;

public class EmailAlreadyExistsException extends RuntimeException {
    public EmailAlreadyExistsException() { super("Email đã được đăng ký"); }
}
