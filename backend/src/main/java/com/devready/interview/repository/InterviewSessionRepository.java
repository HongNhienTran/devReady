package com.devready.interview.repository;

import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewSessionRepository extends JpaRepository<InterviewSession, UUID>, JpaSpecificationExecutor<InterviewSession> {

    List<InterviewSession> findByCandidateIdOrderByCreatedAtDesc(UUID candidateId);

    Optional<InterviewSession> findByIdAndCandidateId(UUID id, UUID candidateId);

    @Query("SELECT s FROM InterviewSession s LEFT JOIN FETCH s.questions q WHERE s.id = :id AND s.candidateId = :candidateId")
    Optional<InterviewSession> findByIdAndCandidateIdWithQuestions(@Param("id") UUID id, @Param("candidateId") UUID candidateId);

    long countByStatus(InterviewStatus status);

    long countByCandidateId(UUID candidateId);

    List<InterviewSession> findTop5ByOrderByCreatedAtDesc();

    @Query(value = "SELECT status, COUNT(*) FROM interview_sessions GROUP BY status", nativeQuery = true)
    List<Object[]> countSessionsByStatus();

    @Query(value = "SELECT COALESCE(NULLIF(TRIM(position), ''), 'Chưa xác định') as pos, COUNT(*) as cnt " +
            "FROM interview_sessions " +
            "GROUP BY COALESCE(NULLIF(TRIM(position), ''), 'Chưa xác định') " +
            "ORDER BY cnt DESC", nativeQuery = true)
    List<Object[]> countSessionsByPosition();

    @Query(value = "SELECT CAST(created_at AS date) as dt, COUNT(*) as cnt " +
            "FROM interview_sessions " +
            "WHERE status = 'COMPLETED' AND created_at >= :startDate " +
            "GROUP BY CAST(created_at AS date) " +
            "ORDER BY dt", nativeQuery = true)
    List<Object[]> countCompletedSessionsDailySince(@Param("startDate") java.time.Instant startDate);

    @Query(value = "SELECT * FROM interview_sessions " +
            "WHERE status = 'INITIALIZED' AND created_at < (NOW() - INTERVAL '15 minutes') " +
            "ORDER BY created_at ASC", nativeQuery = true)
    List<InterviewSession> findInitializedZombies();

    @Query(value = "SELECT * FROM interview_sessions " +
            "WHERE status = 'IN_PROGRESS' " +
            "AND (COALESCE(started_at, created_at) + (COALESCE(duration_minutes, 30) * INTERVAL '1 minute')) < NOW() " +
            "ORDER BY COALESCE(started_at, created_at) ASC", nativeQuery = true)
    List<InterviewSession> findOverdueInProgressSessions();

    @Query(value = "SELECT COUNT(*) FROM interview_sessions " +
            "WHERE status = 'INITIALIZED' AND created_at < (NOW() - INTERVAL '15 minutes')", nativeQuery = true)
    long countInitializedZombies();

    @Query(value = "SELECT COUNT(*) FROM interview_sessions " +
            "WHERE status = 'IN_PROGRESS' " +
            "AND (COALESCE(started_at, created_at) + (COALESCE(duration_minutes, 30) * INTERVAL '1 minute')) < NOW()", nativeQuery = true)
    long countOverdueInProgressSessions();
}
