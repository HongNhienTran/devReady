package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, UUID> {
    Optional<QuizAttempt> findByIdAndCandidateId(UUID id, UUID candidateId);

    List<QuizAttempt> findByCandidateIdOrderByStartedAtDesc(UUID candidateId);

    long countByCandidateId(UUID candidateId);

    long countBySubmittedAtIsNotNull();

    @org.springframework.data.jpa.repository.Query("SELECT AVG(q.score) FROM QuizAttempt q WHERE q.score IS NOT NULL")
    Double getAverageScore();

    @org.springframework.data.jpa.repository.Query("SELECT AVG(q.score) FROM QuizAttempt q WHERE q.candidateId = :candidateId AND q.score IS NOT NULL")
    Double getAverageScoreByCandidateId(@org.springframework.data.repository.query.Param("candidateId") UUID candidateId);
}