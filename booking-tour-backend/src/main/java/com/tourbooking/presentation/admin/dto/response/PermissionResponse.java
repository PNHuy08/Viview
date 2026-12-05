package com.tourbooking.presentation.admin.dto.response;

import com.tourbooking.domain.permission.Permission;

public record PermissionResponse(Integer id, String name, String description) {
    public static PermissionResponse from(Permission permission) {
        return new PermissionResponse(permission.getId(), permission.getName(), permission.getDescription());
    }
}
