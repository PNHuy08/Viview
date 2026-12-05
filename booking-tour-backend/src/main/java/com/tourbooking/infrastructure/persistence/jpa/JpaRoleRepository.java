package com.tourbooking.infrastructure.persistence.jpa;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import java.util.List;

public interface JpaRoleRepository extends JpaRepository<Role, Integer> {
    Optional<Role> findByName(RoleType name);

    List<Role> findAllByOrderByNameAsc();
}
