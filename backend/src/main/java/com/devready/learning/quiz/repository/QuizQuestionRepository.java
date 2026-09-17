package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QuizQuestionRepository extends JpaRepository<QuizQuestion, UUID> {
    List<QuizQuestion> findByQuizIdOrderByOrderIndexAsc(UUID quizId);

    long countByQuizId(UUID quizId);
}