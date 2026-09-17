package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface QuizRepository extends JpaRepository<Quiz, UUID> {
    @Query("SELECT DISTINCT q.topic FROM Quiz q WHERE q.topic IS NOT NULL AND TRIM(q.topic) != '' ORDER BY q.topic ASC")
    List<String> findDistinctTopics();
}