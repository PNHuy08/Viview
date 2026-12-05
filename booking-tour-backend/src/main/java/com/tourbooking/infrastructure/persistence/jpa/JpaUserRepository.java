package com.tourbooking.infrastructure.persistence.jpa;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.User;

import java.util.List;
import java.util.Optional;

public interface JpaUserRepository extends JpaRepository<User, Integer> {
    Optional<User> getUserByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPersonalIdAndIdNot(String personalId, Integer id);

    Optional<User> findByEmail(String email);

    List<User> findByRole_NameAndActiveTrueOrderByFullNameAsc(RoleType roleName);

    @Query("""
                SELECT u
                FROM User u
                JOIN FETCH u.role
                WHERE u.email = :email
            """)
    Optional<User> findByEmailWithRole(@Param("email") String email);
}