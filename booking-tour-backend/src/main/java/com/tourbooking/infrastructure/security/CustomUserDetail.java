package com.tourbooking.infrastructure.security;

import java.util.Collection;
import java.util.ArrayList;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.tourbooking.domain.user.User;

public class CustomUserDetail implements UserDetails {
    private final User user;
    private final Collection<String> permissionNames;

    public CustomUserDetail(User user) {
        this(user, List.of());
    }

    public CustomUserDetail(User user, Collection<String> permissionNames) {
        this.user = user;
        this.permissionNames = permissionNames == null ? List.of() : List.copyOf(permissionNames);
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_" + this.getRole()));
        permissionNames.stream()
                .filter(permissionName -> permissionName != null && !permissionName.isBlank())
                .distinct()
                .map(SimpleGrantedAuthority::new)
                .forEach(authorities::add);
        return authorities;
    }

    public String getRole() {
        return this.user.getRole().getName().name();
    }

    @Override
    public String getPassword() {
        return this.user.getPasswordHash();
    }

    @Override
    public String getUsername() {
        return this.user.getEmail();
    }

    public String getEmail() {
        return this.getUsername();
    }

    public String getFullName() {
        return this.user.getFullName();
    }

    public Integer getId() {
        return this.user.getId();
    }

    @Override
    public boolean isEnabled() {
        return this.user.isActive();
    }
}
