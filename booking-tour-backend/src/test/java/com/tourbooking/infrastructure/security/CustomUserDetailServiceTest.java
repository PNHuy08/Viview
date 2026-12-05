package com.tourbooking.infrastructure.security;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tourbooking.domain.permission.Permission;
import com.tourbooking.domain.permission.RolePermission;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaRolePermissionRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;

@ExtendWith(MockitoExtension.class)
class CustomUserDetailServiceTest {

    @Mock
    private JpaUserRepository userRepository;

    @Mock
    private JpaRolePermissionRepository rolePermissionRepository;

    @Test
    void loadsPermissionAuthoritiesFromTheAuthenticatedUsersRole() {
        Role role = new Role(RoleType.CUSTOMER);
        role.setId(7);
        User user = User.createByAdministrator("Customer", "customer@example.com", "hashed-password", role);

        Permission permission = new Permission();
        permission.setName("BOOKINGS_CREATE");
        RolePermission rolePermission = new RolePermission(role, permission);

        when(userRepository.findByEmailWithRole("customer@example.com")).thenReturn(Optional.of(user));
        when(rolePermissionRepository.findAllByRole_Id(7)).thenReturn(List.of(rolePermission));

        UserDetails loaded = new CustomUserDetailService(userRepository, rolePermissionRepository)
                .loadUserByUsername("customer@example.com");

        assertTrue(loaded.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_CUSTOMER")));
        assertTrue(loaded.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("BOOKINGS_CREATE")));
        verify(rolePermissionRepository).findAllByRole_Id(7);
    }
}
