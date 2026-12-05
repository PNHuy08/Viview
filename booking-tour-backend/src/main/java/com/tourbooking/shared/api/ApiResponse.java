package com.tourbooking.shared.api;

import java.time.Instant;
import java.util.UUID;

public record ApiResponse<T>(boolean success, int status, String code, String message,
        String requestId, Instant timestamp, T data, Object errors) {
    public static <T> ApiResponse<T> success(int status, String code, String message, T data) {
        return new ApiResponse<>(true, status, code, message, UUID.randomUUID().toString(),
                Instant.now(), data, null);
    }

    public static <T> ApiResponse<T> failure(int status, String code, String message, Object errors) {
        return new ApiResponse<>(false, status, code, message, UUID.randomUUID().toString(),
                Instant.now(), null, errors);
    }
}
