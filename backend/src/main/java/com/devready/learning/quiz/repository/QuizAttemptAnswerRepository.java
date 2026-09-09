package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizAttemptAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptAnswerRepository extends JpaRepository<QuizAttemptAnswer, UUID> {
    List<QuizAttemptAnswer> findByAttemptId(UUID attemptId);

    Optional<QuizAttemptAnswer> findByAttemptIdAndQuestionId(UUID attemptId, UUID questionId);
}