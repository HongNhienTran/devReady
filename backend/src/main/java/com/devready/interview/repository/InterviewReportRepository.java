package com.devready.interview.repository;

import com.devready.interview.entity.InterviewReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewReportRepository extends JpaRepository<InterviewReport, UUID> {

    Optional<InterviewReport> findBySessionId(UUID sessionId);

    @Query("SELECT r FROM InterviewReport r WHERE r.session.id IN :sessionIds")
    List<InterviewReport> findBySessionIdIn(@Param("sessionIds") Collection<UUID> sessionIds);

    @Query("SELECT AVG(r.overallScore) FROM InterviewReport r WHERE r.overallScore IS NOT NULL")
    Double getAverageOverallScore();
}
