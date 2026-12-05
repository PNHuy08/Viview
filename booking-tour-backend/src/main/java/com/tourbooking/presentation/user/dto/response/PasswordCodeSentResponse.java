package com.tourbooking.presentation.user.dto.response;

public record PasswordCodeSentResponse(int expiresInSeconds, int resendAfterSeconds) {
}
