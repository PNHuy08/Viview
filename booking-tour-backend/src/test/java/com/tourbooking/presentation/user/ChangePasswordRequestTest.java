package com.tourbooking.presentation.user;

import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import com.tourbooking.presentation.user.dto.request.ChangePasswordRequest;

class ChangePasswordRequestTest {

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @Test
    void rejectsMismatchedConfirmation() {
        var violations = validator.validate(
                new ChangePasswordRequest(
                        "123456",
                        "OldPassword1",
                        "NewPassword1",
                        "DifferentPassword1"));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getMessage().contains("không khớp")));
    }

    @Test
    void rejectsVerificationCodeShorterThanSixDigits() {
        var violations = validator.validate(
                new ChangePasswordRequest(
                        "12345",
                        "OldPassword1",
                        "NewPassword1",
                        "NewPassword1"));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("verificationCode")));
    }

    @Test
    void rejectsVerificationCodeWithNonDigits() {
        var violations = validator.validate(
                new ChangePasswordRequest(
                        "12a456",
                        "OldPassword1",
                        "NewPassword1",
                        "NewPassword1"));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("verificationCode")));
    }

    @Test
    void rejectsNewPasswordShorterThanEightCharacters() {
        var violations = validator.validate(
                new ChangePasswordRequest(
                        "123456",
                        "OldPassword1",
                        "short1",
                        "short1"));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("newPassword")));
    }

    @Test
    void acceptsAFullyValidRequest() {
        var violations = validator.validate(
                new ChangePasswordRequest(
                        "123456",
                        "OldPassword1",
                        "NewPassword1",
                        "NewPassword1"));

        assertTrue(violations.isEmpty());
    }
}