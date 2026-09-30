package com.devready.learning.quiz.repository;

import com.devready.common.enums.Position;
import com.devready.learning.quiz.entity.Quiz;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

    @Query("SELECT DISTINCT q.topic FROM Quiz q WHERE q.topic IS NOT NULL AND TRIM(q.topic) != '' ORDER BY q.topic ASC")
    List<String> findDistinctTopics();

    Page<Quiz> findByIsActiveTrue(Pageable pageable);

    @Query("""
        SELECT q FROM Quiz q
        WHERE q.isActive = true
          AND (:targetPosition IS NULL OR q.targetPosition = :targetPosition)
          AND (:topic IS NULL OR LOWER(q.topic) = LOWER(:topic))
          AND (:level IS NULL OR LOWER(q.level) = LOWER(:level))
          AND (:search IS NULL OR LOWER(q.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(q.topic) LIKE LOWER(CONCAT('%', :search, '%')))
    """)
    Page<Quiz> filterQuizzes(
            @Param("targetPosition") Position targetPosition,
            @Param("topic") String topic,
            @Param("level") String level,
            @Param("search") String search,
            Pageable pageable
    );
}