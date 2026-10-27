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

    @Query(value = "SELECT " +
            "COALESCE(AVG(overall_score), 0) as avg_overall, " +
            "COALESCE(AVG(technical_score), 0) as avg_technical, " +
            "COALESCE(AVG(problem_solving_score), 0) as avg_problem, " +
            "COALESCE(AVG(communication_score), 0) as avg_comm, " +
            "COALESCE(AVG(focus_score), 0) as avg_focus, " +
            "COALESCE(AVG(attire_score), 0) as avg_attire, " +
            "COUNT(*) as total_count " +
            "FROM interview_reports WHERE overall_score IS NOT NULL", nativeQuery = true)
    List<Object[]> getPillarAveragesAndCount();

    @Query(value = "SELECT " +
            "COALESCE(SUM(CASE WHEN overall_score >= 85 THEN 1 ELSE 0 END), 0) as excellent_count, " +
            "COALESCE(SUM(CASE WHEN overall_score >= 70 AND overall_score < 85 THEN 1 ELSE 0 END), 0) as good_count, " +
            "COALESCE(SUM(CASE WHEN overall_score >= 50 AND overall_score < 70 THEN 1 ELSE 0 END), 0) as passing_count, " +
            "COALESCE(SUM(CASE WHEN overall_score < 50 THEN 1 ELSE 0 END), 0) as poor_count " +
            "FROM interview_reports WHERE overall_score IS NOT NULL", nativeQuery = true)
    List<Object[]> getScoreDistributionCounts();
}
