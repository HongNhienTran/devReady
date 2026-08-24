package com.devready.resume.repository;

import com.devready.resume.entity.CvAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvAnalysisRepository extends JpaRepository<CvAnalysis, UUID> {

    List<CvAnalysis> findByCvIdOrderByAnalyzedAtDesc(UUID cvId);

    Optional<CvAnalysis> findFirstByCvIdOrderByAnalyzedAtDesc(UUID cvId);
}
