package com.tourbooking.presentation.admin.dto.response;

import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;

public record RoleResponse(Integer id, RoleType name) {
    public static RoleResponse from(Role role) {
        return new RoleResponse(role.getId(), role.getName());
    }
}
