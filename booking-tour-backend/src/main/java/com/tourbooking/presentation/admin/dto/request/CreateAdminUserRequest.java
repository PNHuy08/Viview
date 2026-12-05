package com.tourbooking.presentation.admin.dto.request;

import com.tourbooking.domain.role.RoleType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateAdminUserRequest(
                @NotBlank @Size(max = 255) String fullName,
                @NotBlank @Email @Size(max = 255) String email,
                @NotBlank @Size(min = 8, max = 72) String password,
                @Size(max = 20) String phone,
                @Size(max = 255) String address,
                @NotNull RoleType role) {
}
