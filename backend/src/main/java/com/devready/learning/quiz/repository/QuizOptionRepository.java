package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.QuizOption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizOptionRepository extends JpaRepository<QuizOption, Long> {
    List<QuizOption> findByQuestionIdOrderByOrderIndexAsc(Long questionId);

    List<QuizOption> findByQuestionIdInOrderByOrderIndexAsc(List<Long> questionIds);
}