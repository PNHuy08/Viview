package com.tourbooking.presentation.admin;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.tourbooking.application.role.RoleService;
import com.tourbooking.presentation.admin.dto.request.UpdateRolePermissionsRequest;
import com.tourbooking.presentation.admin.dto.response.*;
import com.tourbooking.shared.api.ApiResponse;

@RestController
@RequestMapping("/api/admin/roles")
@RequiredArgsConstructor
public class RoleAdminController {
    private final RoleService roleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleResponse>>> roles() {
        return ResponseEntity.ok(ApiResponse.success(200, "ROLES_FETCHED", "Roles retrieved successfully",
                roleService.getRoles().stream().map(RoleResponse::from).toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoleResponse>> role(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(200, "ROLE_FETCHED", "Role retrieved successfully",
                RoleResponse.from(roleService.getRole(id))));
    }

    @GetMapping("/{id}/permissions")
    public ResponseEntity<ApiResponse<List<PermissionResponse>>> permissions(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(200, "PERMISSIONS_FETCHED", "Permissions retrieved successfully",
                roleService.getPermissions(id).stream().map(PermissionResponse::from).toList()));
    }

    @PutMapping("/{id}/permissions")
    public ResponseEntity<ApiResponse<List<PermissionResponse>>> updatePermissions(@PathVariable Integer id,
            @Valid @RequestBody UpdateRolePermissionsRequest request) {
        return ResponseEntity.ok(ApiResponse.success(200, "PERMISSIONS_UPDATED", "Permissions updated successfully",
                roleService.updatePermissions(id, request.permissionIds()).stream().map(PermissionResponse::from)
                        .toList()));
    }
}
