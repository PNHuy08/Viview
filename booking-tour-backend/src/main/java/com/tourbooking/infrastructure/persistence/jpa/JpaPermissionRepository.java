package com.tourbooking.infrastructure.persistence.jpa;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tourbooking.domain.permission.Permission;

public interface JpaPermissionRepository extends JpaRepository<Permission, Integer> {
    List<Permission> findAllByOrderByNameAsc();

    Optional<Permission> findByName(String name);
}
