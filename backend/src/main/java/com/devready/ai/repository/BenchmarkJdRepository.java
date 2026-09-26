package com.devready.ai.repository;

import com.devready.ai.entity.BenchmarkJd;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface BenchmarkJdRepository extends JpaRepository<BenchmarkJd, UUID> {
    Optional<BenchmarkJd> findByPositionCategory(String positionCategory);
}
