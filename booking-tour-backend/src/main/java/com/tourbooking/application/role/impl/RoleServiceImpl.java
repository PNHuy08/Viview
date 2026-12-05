package com.tourbooking.application.role.impl;

import org.springframework.stereotype.Service;

import com.tourbooking.application.role.RoleService;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.infrastructure.persistence.jpa.JpaRoleRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaPermissionRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaRolePermissionRepository;
import com.tourbooking.domain.permission.Permission;
import com.tourbooking.domain.permission.RolePermission;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;
import com.tourbooking.shared.exception.ResourceNotFoundException;

@Service
public class RoleServiceImpl implements RoleService {
    private final JpaRoleRepository roleRepository;
    private final JpaPermissionRepository permissionRepository;
    private final JpaRolePermissionRepository rolePermissionRepository;

    public RoleServiceImpl(JpaRoleRepository roleRepository, JpaPermissionRepository permissionRepository,
            JpaRolePermissionRepository rolePermissionRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.rolePermissionRepository = rolePermissionRepository;
    }

    @Override
    public Role getCustomerRole() {
        return getRole(RoleType.CUSTOMER);
    }

    @Override
    public Role getRole(RoleType roleType) {
        return roleRepository.findByName(roleType)
                .orElseThrow(() -> new ResourceNotFoundException("Role is not configured: " + roleType));
    }

    @Override
    public Role getRole(Integer roleId) {
        return getRoleById(roleId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Role> getRoles() {
        return roleRepository.findAllByOrderByNameAsc();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Permission> getPermissions(Integer roleId) {
        getRoleById(roleId);
        return rolePermissionRepository.findAllByRole_Id(roleId).stream()
                .map(RolePermission::getPermission).toList();
    }

    @Override
    @Transactional
    public List<Permission> updatePermissions(Integer roleId, Set<Integer> permissionIds) {
        Role role = getRoleById(roleId);
        List<Permission> permissions = permissionRepository.findAllById(permissionIds);
        if (permissions.size() != permissionIds.size()) {
            throw new ResourceNotFoundException("Một hoặc nhiều quyền không tồn tại");
        }
        rolePermissionRepository.deleteAllByRole_Id(roleId);
        rolePermissionRepository.saveAll(permissions.stream()
                .map(permission -> new RolePermission(role, permission)).toList());
        return permissions;
    }

    private Role getRoleById(Integer roleId) {
        return roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vai trò: " + roleId));
    }
}
