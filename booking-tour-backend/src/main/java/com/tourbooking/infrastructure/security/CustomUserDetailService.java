package com.tourbooking.infrastructure.security;

import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaRolePermissionRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailService implements UserDetailsService {

    private final JpaUserRepository jpaUserRepository;
    private final JpaRolePermissionRepository rolePermissionRepository;

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        Optional<User> user = this.jpaUserRepository.findByEmailWithRole(email);

        User authenticatedUser = user.orElseThrow(() ->
                new UsernameNotFoundException(
                        "Not found User with email " + email
                )
        );

        List<String> permissionNames = rolePermissionRepository
                .findAllByRole_Id(authenticatedUser.getRole().getId())
                .stream()
                .map(rolePermission -> rolePermission.getPermission().getName())
                .toList();

        return new CustomUserDetail(authenticatedUser, permissionNames);
    }
}
