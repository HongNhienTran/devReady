package com.devready.ai.repository;

import com.devready.ai.entity.MlTrainingSample;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface MlTrainingSampleRepository extends JpaRepository<MlTrainingSample, UUID> {
    Optional<MlTrainingSample> findByCategory(String category);
}
