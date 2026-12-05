package com.tourbooking.application.role;

import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.permission.Permission;
import java.util.List;
import java.util.Set;

public interface RoleService {
    Role getCustomerRole();
    Role getRole(RoleType roleType);
    Role getRole(Integer roleId);
    List<Role> getRoles();
    List<Permission> getPermissions(Integer roleId);
    List<Permission> updatePermissions(Integer roleId, Set<Integer> permissionIds);
}
