package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizAttempt;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    Optional<QuizAttempt> findByIdAndCandidateId(Long id, UUID candidateId);

    /**
     * Khóa bản ghi attempt (SELECT ... FOR UPDATE) để tuần tự hóa các thao tác ghi
     * (lưu đáp án / nộp bài) và chống double-submit.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM QuizAttempt a WHERE a.id = :id AND a.candidateId = :candidateId")
    Optional<QuizAttempt> findByIdAndCandidateIdForUpdate(@Param("id") Long id, @Param("candidateId") UUID candidateId);

    List<QuizAttempt> findByCandidateIdOrderByStartedAtDesc(UUID candidateId);

    List<QuizAttempt> findByCandidateIdAndQuizIdOrderByStartedAtDesc(UUID candidateId, Long quizId);

    List<QuizAttempt> findByCandidateIdAndQuizIdIn(UUID candidateId, Collection<Long> quizIds);

    long countByCandidateId(UUID candidateId);

    long countBySubmittedAtIsNotNull();

    @Query("SELECT AVG(q.score) FROM QuizAttempt q WHERE q.score IS NOT NULL")
    Double getAverageScore();

    @Query("SELECT AVG(q.score) FROM QuizAttempt q WHERE q.candidateId = :candidateId AND q.score IS NOT NULL")
    Double getAverageScoreByCandidateId(@Param("candidateId") UUID candidateId);

    @Query("SELECT q.candidateId, COUNT(q), AVG(q.score), MAX(q.startedAt) FROM QuizAttempt q WHERE q.candidateId IN :candidateIds GROUP BY q.candidateId")
    List<Object[]> getStatsAndLatestByCandidateIds(@Param("candidateIds") Collection<UUID> candidateIds);
}