package com.devready.learning.quiz.repository;

import com.devready.learning.quiz.entity.Quiz;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long>, JpaSpecificationExecutor<Quiz> {

    @Query("SELECT DISTINCT q.topic FROM Quiz q WHERE q.topic IS NOT NULL AND TRIM(q.topic) != '' ORDER BY q.topic ASC")
    List<String> findDistinctTopics();

    Page<Quiz> findByIsActiveTrue(Pageable pageable);

    List<Quiz> findTop3ByIsActiveTrueAndTopicContainingIgnoreCase(String topic);

    List<Quiz> findTop3ByIsActiveTrueAndTitleContainingIgnoreCase(String title);
}