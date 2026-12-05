package com.tourbooking.shared.exception;

public class SamePasswordException extends RuntimeException {

    public SamePasswordException() {
        super("Mật khẩu mới phải khác mật khẩu hiện tại");
    }
}