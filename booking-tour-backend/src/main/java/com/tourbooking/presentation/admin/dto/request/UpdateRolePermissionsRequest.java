package com.tourbooking.presentation.admin.dto.request;

import java.util.Set;
import jakarta.validation.constraints.NotNull;

public record UpdateRolePermissionsRequest(@NotNull Set<Integer> permissionIds) {
}
