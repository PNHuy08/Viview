package com.tourbooking.application.admin;

import java.util.List;
import com.tourbooking.presentation.admin.dto.request.CreateAdminUserRequest;
import com.tourbooking.presentation.admin.dto.request.UpdateAdminUserRequest;
import com.tourbooking.presentation.admin.dto.request.UpdateUserActiveRequest;
import com.tourbooking.presentation.admin.dto.response.AdminUserResponse;

public interface AdminUserService {
    AdminUserResponse create(CreateAdminUserRequest request);

    List<AdminUserResponse> findAll();

    AdminUserResponse findById(Integer id);

    AdminUserResponse update(Integer id, UpdateAdminUserRequest request);

    AdminUserResponse updateActive(Integer id, UpdateUserActiveRequest request);
}
