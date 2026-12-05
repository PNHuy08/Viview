package com.tourbooking.application.admin.impl;

import java.util.List;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import com.tourbooking.application.admin.AdminUserService;
import com.tourbooking.application.role.RoleService;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.presentation.admin.dto.request.CreateAdminUserRequest;
import com.tourbooking.presentation.admin.dto.request.UpdateAdminUserRequest;
import com.tourbooking.presentation.admin.dto.request.UpdateUserActiveRequest;
import com.tourbooking.presentation.admin.dto.response.AdminUserResponse;
import com.tourbooking.shared.exception.EmailAlreadyExistsException;
import com.tourbooking.shared.exception.ResourceNotFoundException;

@Service
@RequiredArgsConstructor
public class AdminUserServiceImpl implements AdminUserService {
    private final JpaUserRepository userRepository;
    private final RoleService roleService;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public AdminUserResponse create(CreateAdminUserRequest request) {
        String email = normalize(request.email());
        if (userRepository.existsByEmail(email))
            throw new EmailAlreadyExistsException();
        User user = User.createByAdministrator(request.fullName().trim(), email,
                passwordEncoder.encode(request.password()), roleService.getRole(request.role()));
        user.setPhone(trimToNull(request.phone()));
        user.setAddress(trimToNull(request.address()));
        return save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminUserResponse> findAll() {
        return userRepository.findAll().stream().map(AdminUserResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AdminUserResponse findById(Integer id) {
        return AdminUserResponse.from(getUser(id));
    }

    @Override
    @Transactional
    public AdminUserResponse update(Integer id, UpdateAdminUserRequest request) {
        User user = getUser(id);
        String email = normalize(request.email());
        if (!email.equals(user.getEmail()) && userRepository.existsByEmail(email))
            throw new EmailAlreadyExistsException();
        user.updateByAdministrator(request.fullName().trim(), email, trimToNull(request.phone()),
                trimToNull(request.address()), roleService.getRole(request.role()));
        if (request.password() != null && !request.password().isBlank())
            user.changePassword(passwordEncoder.encode(request.password()));
        return save(user);
    }

    @Override
    @Transactional
    public AdminUserResponse updateActive(Integer id, UpdateUserActiveRequest request) {
        User user = getUser(id);
        if (request.active())
            user.activate();
        else
            user.deactivate();
        return save(user);
    }

    private User getUser(Integer id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng: " + id));
    }

    private AdminUserResponse save(User user) {
        try {
            return AdminUserResponse.from(userRepository.save(user));
        } catch (DataIntegrityViolationException ex) {
            throw new EmailAlreadyExistsException();
        }
    }

    private String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null)
            return null;
        String v = value.trim();
        return v.isEmpty() ? null : v;
    }
}
