package com.tourbooking.presentation.admin;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.tourbooking.application.admin.AdminUserService;
import com.tourbooking.presentation.admin.dto.request.*;
import com.tourbooking.presentation.admin.dto.response.AdminUserResponse;
import com.tourbooking.shared.api.ApiResponse;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {
    private final AdminUserService service;

    @PostMapping
    public ResponseEntity<ApiResponse<AdminUserResponse>> create(@Valid @RequestBody CreateAdminUserRequest request) {
        return ResponseEntity.status(201)
                .body(ApiResponse.success(201, "USER_CREATED", "User created successfully", service.create(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AdminUserResponse>>> findAll() {
        return ResponseEntity
                .ok(ApiResponse.success(200, "USERS_FETCHED", "Users retrieved successfully", service.findAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AdminUserResponse>> findById(@PathVariable Integer id) {
        return ResponseEntity
                .ok(ApiResponse.success(200, "USER_FETCHED", "User retrieved successfully", service.findById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AdminUserResponse>> update(@PathVariable Integer id,
            @Valid @RequestBody UpdateAdminUserRequest request) {
        return ResponseEntity
                .ok(ApiResponse.success(200, "USER_UPDATED", "User updated successfully", service.update(id, request)));
    }

    @PutMapping("/{id}/active")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateActive(@PathVariable Integer id,
            @Valid @RequestBody UpdateUserActiveRequest request) {
        return ResponseEntity.ok(ApiResponse.success(200, "USER_STATUS_UPDATED", "User status updated successfully",
                service.updateActive(id, request)));
    }
}
