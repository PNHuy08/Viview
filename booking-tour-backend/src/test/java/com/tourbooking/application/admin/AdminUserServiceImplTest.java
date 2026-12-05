package com.tourbooking.application.admin;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.tourbooking.application.admin.impl.AdminUserServiceImpl;
import com.tourbooking.application.role.RoleService;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.presentation.admin.dto.request.*;
import com.tourbooking.presentation.admin.dto.response.AdminUserResponse;
import com.tourbooking.shared.exception.EmailAlreadyExistsException;

@ExtendWith(MockitoExtension.class)
class AdminUserServiceImplTest {
    @Mock JpaUserRepository users;
    @Mock RoleService roles;
    @Mock PasswordEncoder encoder;
    private AdminUserService service;
    private Role adminRole;

    @BeforeEach void setUp() {
        service = new AdminUserServiceImpl(users, roles, encoder);
        adminRole = new Role(RoleType.ADMIN); adminRole.setId(1);
        lenient().when(roles.getRole(RoleType.ADMIN)).thenReturn(adminRole);
        lenient().when(users.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test void createsActiveUserWithHashedPasswordAndSafeResponse() {
        when(users.existsByEmail("admin@example.com")).thenReturn(false);
        when(encoder.encode("Password123")).thenReturn("hashed");
        AdminUserResponse response = service.create(new CreateAdminUserRequest(" Admin ", " ADMIN@EXAMPLE.COM ",
                "Password123", "123", "Address", RoleType.ADMIN));
        assertEquals("admin@example.com", response.email());
        assertTrue(response.active());
        verify(encoder).encode("Password123");
        assertFalse(response.toString().contains("hashed"));
    }

    @Test void rejectsDuplicateEmail() {
        when(users.existsByEmail("admin@example.com")).thenReturn(true);
        assertThrows(EmailAlreadyExistsException.class, () -> service.create(
                new CreateAdminUserRequest("Admin", "admin@example.com", "Password123", null, null, RoleType.ADMIN)));
        verify(users, never()).save(any());
    }

    @Test void updatePreservesPasswordWhenPasswordIsAbsent() {
        User user = User.createByAdministrator("Old", "old@example.com", "old-hash", adminRole);
        when(users.findById(7)).thenReturn(Optional.of(user));
        when(users.existsByEmail("new@example.com")).thenReturn(false);
        UpdateAdminUserRequest request = new UpdateAdminUserRequest("New", "new@example.com", null, null, null, RoleType.ADMIN);
        service.update(7, request);
        assertEquals("old-hash", user.getPasswordHash());
        verify(encoder, never()).encode(anyString());
    }

    @Test void deactivatesAndReactivatesUser() {
        User user = User.createByAdministrator("User", "user@example.com", "hash", adminRole);
        when(users.findById(7)).thenReturn(Optional.of(user));
        service.updateActive(7, new UpdateUserActiveRequest(false));
        assertFalse(user.isActive());
        service.updateActive(7, new UpdateUserActiveRequest(true));
        assertTrue(user.isActive());
    }
}
