package com.devready.interview.repository;

import com.devready.interview.entity.InterviewQuestionBank;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewQuestionBankRepository extends JpaRepository<InterviewQuestionBank, UUID>, JpaSpecificationExecutor<InterviewQuestionBank> {

    Optional<InterviewQuestionBank> findByExternalId(String externalId);

    boolean existsByExternalId(String externalId);

    List<InterviewQuestionBank> findByCategoryIgnoreCase(String category);

    @Query("SELECT q FROM InterviewQuestionBank q WHERE LOWER(TRIM(q.question)) = LOWER(TRIM(:question))")
    Optional<InterviewQuestionBank> findFirstByQuestionTrimmed(@Param("question") String question);

    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "(:level IS NULL OR q.targetLevel = :level OR q.targetLevel IN ('INTERN', 'FRESHER', 'CƠ BẢN')) AND " +
           "(:category IS NULL OR LOWER(q.category) LIKE LOWER(CONCAT('%', :category, '%')))")
    List<InterviewQuestionBank> findMatchingQuestions(
            @Param("level") String level,
            @Param("category") String category
    );

    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "(:level IS NULL OR q.targetLevel = :level OR q.targetLevel IN ('INTERN', 'FRESHER', 'CƠ BẢN')) AND " +
           "(:keyword IS NULL OR LOWER(q.category) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(q.tags) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(q.question) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<InterviewQuestionBank> findBySkillKeyword(
            @Param("level") String level,
            @Param("keyword") String keyword
    );

    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "(:position IS NULL OR UPPER(q.targetPositions) LIKE UPPER(CONCAT('%', :position, '%'))) AND " +
           "(:level IS NULL OR q.targetLevel = :level OR q.targetLevel IN ('INTERN', 'FRESHER', 'CƠ BẢN')) AND " +
           "(:keyword IS NULL OR LOWER(q.category) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(q.tags) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(q.question) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<InterviewQuestionBank> findByPositionAndSkillKeyword(
            @Param("position") String position,
            @Param("level") String level,
            @Param("keyword") String keyword
    );

    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "(:position IS NULL OR UPPER(q.targetPositions) LIKE UPPER(CONCAT('%', :position, '%'))) AND " +
           "(:level IS NULL OR UPPER(q.targetLevel) = UPPER(:level) OR " +
           " (:level = 'CƠ BẢN' AND UPPER(q.targetLevel) IN ('CƠ BẢN', 'INTERN', 'FRESHER', 'BASIC', 'EASY')) OR " +
           " (:level = 'TRUNG BÌNH' AND UPPER(q.targetLevel) IN ('TRUNG BÌNH', 'JUNIOR', 'MID', 'MEDIUM', 'ADVANCED'))) AND " +
           "(:keyword IS NULL OR LOWER(q.category) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(q.tags) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(q.question) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<InterviewQuestionBank> findByPositionAndExactLevelAndSkillKeyword(
            @Param("position") String position,
            @Param("level") String level,
            @Param("keyword") String keyword
    );

    @Query(value = "SELECT * FROM interview_question_bank ORDER BY RANDOM() LIMIT :limit", nativeQuery = true)
    List<InterviewQuestionBank> findRandomQuestions(@Param("limit") int limit);

    @Query(value = "SELECT * FROM interview_question_bank WHERE " +
           "(:position IS NULL OR UPPER(target_positions) LIKE UPPER(CONCAT('%', :position, '%'))) " +
           "ORDER BY RANDOM() LIMIT :limit", nativeQuery = true)
    List<InterviewQuestionBank> findRandomQuestionsByPosition(
            @Param("position") String position,
            @Param("limit") int limit
    );

    @Query("SELECT DISTINCT q.category FROM InterviewQuestionBank q WHERE q.category IS NOT NULL ORDER BY q.category ASC")
    List<String> findDistinctCategories();
}
