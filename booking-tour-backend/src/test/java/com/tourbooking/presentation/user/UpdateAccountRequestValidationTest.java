package com.tourbooking.presentation.user;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import com.tourbooking.domain.user.Gender;
import com.tourbooking.presentation.user.dto.request.UpdateAccountRequest;

import jakarta.validation.Validation;
import jakarta.validation.Validator;

class UpdateAccountRequestValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @Test
    void rejectsBlankRequiredFields() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        " ",
                        " ",
                        null,
                        null,
                        null,
                        null));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("fullName")));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("phone")));
    }

    @Test
    void rejectsOversizedFullNameAndAddress() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        "a".repeat(256),
                        "0912345678",
                        null,
                        null,
                        null,
                        "a".repeat(256)));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("fullName")));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("address")));
    }

    @Test
    void rejectsInvalidPhoneFormat() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        "John Doe",
                        "not-a-phone",
                        null,
                        null,
                        null,
                        null));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("phone")));
    }

    @Test
    void rejectsFutureDateOfBirth() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        "John Doe",
                        "0912345678",
                        LocalDate.now().plusDays(1),
                        null,
                        null,
                        null));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("dateOfBirth")));
    }

    @Test
    void rejectsTooShortPersonalId() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        "John Doe",
                        "0912345678",
                        null,
                        Gender.MALE,
                        "abc",
                        null));

        assertTrue(violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("personalId")));
    }

    @Test
    void acceptsBlankPersonalIdAsNotProvided() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        "John Doe",
                        "0912345678",
                        null,
                        Gender.OTHER,
                        "",
                        null));

        assertTrue(violations.stream()
                .noneMatch(v -> v.getPropertyPath().toString().equals("personalId")));
    }

    @Test
    void acceptsAFullyValidRequest() {
        var violations = validator.validate(
                new UpdateAccountRequest(
                        "John Doe",
                        "0912345678",
                        LocalDate.of(1995, 8, 15),
                        Gender.MALE,
                        "079095012345",
                        "Some address"));

        assertTrue(violations.isEmpty());
    }
}