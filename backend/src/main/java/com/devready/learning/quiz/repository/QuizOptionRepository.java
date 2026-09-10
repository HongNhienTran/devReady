package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizOption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QuizOptionRepository extends JpaRepository<QuizOption, UUID> {
    List<QuizOption> findByQuestionIdOrderByOrderIndexAsc(UUID questionId);
}