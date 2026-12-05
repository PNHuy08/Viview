package com.tourbooking.infrastructure.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

class CustomUserDetailTest {

    @Test
    void customerReceivesRoleAndAssignedPermissionAuthorities() {
        assertAuthorities(RoleType.CUSTOMER, List.of("BOOKINGS_CREATE", "BOOKINGS_VIEW"));
    }

    @Test
    void tourManagerReceivesRoleAndAssignedPermissionAuthorities() {
        assertAuthorities(RoleType.TOUR_MANAGER, List.of("TOURS_UPDATE", "REVIEWS_UPDATE"));
    }

    @Test
    void adminReceivesRoleAndAssignedPermissionAuthorities() {
        assertAuthorities(RoleType.ADMIN, List.of("USERS_VIEW", "ROLES_UPDATE"));
    }

    @Test
    void tourGuideReceivesOnlyAssignedPermissionAuthorities() {
        CustomUserDetail userDetail = userDetail(RoleType.TOUR_GUIDE, List.of("DEPARTURES_VIEW"));

        Set<String> authorities = authorityNames(userDetail);

        assertEquals(Set.of("ROLE_TOUR_GUIDE", "DEPARTURES_VIEW"), authorities);
    }

    @Test
    void roleWithoutPermissionsStillReceivesRoleAuthority() {
        Set<String> authorities = authorityNames(userDetail(RoleType.CUSTOMER, List.of()));

        assertEquals(Set.of("ROLE_CUSTOMER"), authorities);
    }

    private void assertAuthorities(RoleType role, List<String> permissions) {
        Set<String> authorities = authorityNames(userDetail(role, permissions));

        assertTrue(authorities.contains("ROLE_" + role.name()));
        assertTrue(authorities.containsAll(permissions));
        assertEquals(permissions.size() + 1, authorities.size());
    }

    private CustomUserDetail userDetail(RoleType role, List<String> permissions) {
        Role userRole = new Role(role);
        User user = User.createByAdministrator("Test User", "test@example.com", "hashed-password", userRole);
        return new CustomUserDetail(user, permissions);
    }

    private Set<String> authorityNames(CustomUserDetail userDetail) {
        return userDetail.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .collect(Collectors.toSet());
    }
}
