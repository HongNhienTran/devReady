package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    Optional<QuizAttempt> findByIdAndCandidateId(Long id, UUID candidateId);

    List<QuizAttempt> findByCandidateIdOrderByStartedAtDesc(UUID candidateId);

    long countByCandidateId(UUID candidateId);

    long countBySubmittedAtIsNotNull();

    @Query("SELECT AVG(q.score) FROM QuizAttempt q WHERE q.score IS NOT NULL")
    Double getAverageScore();

    @Query("SELECT AVG(q.score) FROM QuizAttempt q WHERE q.candidateId = :candidateId AND q.score IS NOT NULL")
    Double getAverageScoreByCandidateId(@Param("candidateId") UUID candidateId);
}