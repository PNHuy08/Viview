package com.tourbooking.infrastructure.persistence.jpa;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tourbooking.domain.user.PasswordChangeCode;

public interface JpaPasswordChangeCodeRepository extends JpaRepository<PasswordChangeCode, Integer> {

    Optional<PasswordChangeCode> findTopByUser_IdOrderByCreatedAtDesc(Integer userId);

    void deleteByUser_Id(Integer userId);
}
