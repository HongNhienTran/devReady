package com.devready.interview.repository;

import com.devready.interview.entity.InterviewReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewReportRepository extends JpaRepository<InterviewReport, UUID> {

    Optional<InterviewReport> findBySessionId(UUID sessionId);

    @org.springframework.data.jpa.repository.Query("SELECT AVG(r.overallScore) FROM InterviewReport r WHERE r.overallScore IS NOT NULL")
    Double getAverageOverallScore();
}
