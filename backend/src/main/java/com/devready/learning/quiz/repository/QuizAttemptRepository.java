package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, UUID> {
    Optional<QuizAttempt> findByIdAndCandidateId(UUID id, UUID candidateId);

    List<QuizAttempt> findByCandidateIdOrderByStartedAtDesc(UUID candidateId);
}