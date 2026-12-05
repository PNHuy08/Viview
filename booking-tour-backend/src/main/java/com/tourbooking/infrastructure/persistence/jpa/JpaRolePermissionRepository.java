package com.tourbooking.infrastructure.persistence.jpa;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.tourbooking.domain.permission.RolePermission;

public interface JpaRolePermissionRepository extends JpaRepository<RolePermission, Integer> {

    @EntityGraph(attributePaths = "permission")
    List<RolePermission> findAllByRole_Id(Integer roleId);

    void deleteAllByRole_Id(Integer roleId);
}