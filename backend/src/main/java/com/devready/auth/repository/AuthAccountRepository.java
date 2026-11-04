package com.devready.auth.repository;

import com.devready.auth.entity.AuthAccount;
import com.devready.common.enums.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface AuthAccountRepository extends JpaRepository<AuthAccount, UUID> {

    Optional<AuthAccount> findByUserIdAndProvider(UUID userId, AuthProvider provider);

    boolean existsByUserId(UUID userId);
}
