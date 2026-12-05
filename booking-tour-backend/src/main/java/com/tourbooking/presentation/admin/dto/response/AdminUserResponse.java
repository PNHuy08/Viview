package com.tourbooking.presentation.admin.dto.response;

import java.time.Instant;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;

public record AdminUserResponse(Integer id, String fullName, String email, String phone, String address,
        RoleType role, boolean active, Instant createdAt) {
    public static AdminUserResponse from(User user) {
        return new AdminUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                user.getAddress(), user.getRole().getName(), user.isActive(), user.getCreatedAt());
    }
}
