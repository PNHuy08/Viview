package com.tourbooking.presentation.user.dto.response;

import java.time.LocalDate;

import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.Gender;
import com.tourbooking.domain.user.User;

public record AccountInfoResponse(
        Integer id,
        String fullName,
        String email,
        String phone,
        LocalDate dateOfBirth,
        Gender gender,
        String personalId,
        String address,
        String picture,
        RoleType role,
        boolean verified) {

    public static AccountInfoResponse from(User user) {
        return new AccountInfoResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getDateOfBirth(),
                user.getGender(),
                user.getPersonalId(),
                user.getAddress(),
                user.getPicture(),
                user.getRole().getName(),
                user.isActive());
    }
}
