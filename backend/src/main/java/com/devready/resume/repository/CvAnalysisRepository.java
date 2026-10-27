package com.devready.resume.repository;

import com.devready.resume.entity.CvAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvAnalysisRepository extends JpaRepository<CvAnalysis, UUID>, JpaSpecificationExecutor<CvAnalysis> {

    List<CvAnalysis> findByCvIdOrderByAnalyzedAtDesc(UUID cvId);

    Optional<CvAnalysis> findFirstByCvIdOrderByAnalyzedAtDesc(UUID cvId);

    @Query("SELECT a FROM CvAnalysis a JOIN FETCH a.cv WHERE a.cv.candidateId = :candidateId ORDER BY a.analyzedAt DESC")
    List<CvAnalysis> findByCandidateIdOrderByAnalyzedAtDesc(@Param("candidateId") UUID candidateId);

    long countByCvCandidateId(UUID candidateId);

    List<CvAnalysis> findTop5ByOrderByAnalyzedAtDesc();

    @Query(value = "SELECT CAST(analyzed_at AS date) as dt, COUNT(*) as cnt " +
            "FROM cv_analyses " +
            "WHERE analyzed_at >= :startDate " +
            "GROUP BY CAST(analyzed_at AS date) " +
            "ORDER BY dt", nativeQuery = true)
    List<Object[]> countCvAnalysesDailySince(@Param("startDate") java.time.Instant startDate);
}
