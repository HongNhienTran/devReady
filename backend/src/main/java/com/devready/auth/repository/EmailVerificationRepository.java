package com.devready.auth.repository;

import com.devready.auth.entity.EmailVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface EmailVerificationRepository extends JpaRepository<EmailVerification, UUID> {

    Optional<EmailVerification> findByToken(String token);

    Optional<EmailVerification> findTopByUserIdOrderByExpiresAtDesc(UUID userId);

    void deleteByUserId(UUID userId);
}
