package com.tourbooking.presentation.auth.dto.response;

import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;

public record RegisterResponse(Integer id, String fullName, String email, RoleType role, boolean isActive) {
    public static RegisterResponse from(User user) {
        return new RegisterResponse(user.getId(), user.getFullName(), user.getEmail(),
                user.getRole().getName(), user.isActive());
    }
}
