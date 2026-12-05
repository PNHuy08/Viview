package com.tourbooking.shared.exception;

public class TourCodeAlreadyExistsException extends RuntimeException {
    public TourCodeAlreadyExistsException(String tourCode) {
        super("Mã tour '" + tourCode + "' đã tồn tại");
    }
}
