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

    @Query(value = "SELECT * FROM interview_question_bank ORDER BY RANDOM() LIMIT :limit", nativeQuery = true)
    List<InterviewQuestionBank> findRandomQuestions(@Param("limit") int limit);
}
