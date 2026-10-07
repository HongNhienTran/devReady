package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizAttemptAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QuizAttemptAnswerRepository extends JpaRepository<QuizAttemptAnswer, Long> {
    List<QuizAttemptAnswer> findByAttemptId(Long attemptId);

    Optional<QuizAttemptAnswer> findByAttemptIdAndQuestionId(Long attemptId, Long questionId);
}