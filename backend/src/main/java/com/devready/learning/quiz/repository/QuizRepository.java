package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long>, JpaSpecificationExecutor<Quiz> {

    @Query("SELECT DISTINCT q.topic FROM Quiz q WHERE q.isActive = true AND q.topic IS NOT NULL AND TRIM(q.topic) != '' ORDER BY q.topic ASC")
    List<String> findDistinctTopics();

    @Query("SELECT DISTINCT UPPER(TRIM(q.level)) FROM Quiz q WHERE q.isActive = true AND q.level IS NOT NULL AND TRIM(q.level) != '' ORDER BY UPPER(TRIM(q.level)) ASC")
    List<String> findDistinctActiveLevels();

    boolean existsByTitleIgnoreCase(String title);
}