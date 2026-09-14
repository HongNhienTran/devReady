package com.devready.learning.streak.repository;

import com.devready.learning.streak.entity.LearningProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LearningProgressRepository extends JpaRepository<LearningProgress, UUID> {
    long countByStreakGreaterThan(Integer streak);
}
