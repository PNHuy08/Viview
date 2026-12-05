package com.tourbooking.shared.exception;

public class InvalidCurrentPasswordException extends RuntimeException {

    public InvalidCurrentPasswordException() {
        super("Mật khẩu hiện tại không đúng");
    }
}