package com.devready.interview.repository;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.entity.InterviewQuestionBank;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewQuestionBankRepository extends JpaRepository<InterviewQuestionBank, UUID>, JpaSpecificationExecutor<InterviewQuestionBank> {

    Optional<InterviewQuestionBank> findByExternalId(String externalId);

    boolean existsByExternalId(String externalId);

    List<InterviewQuestionBank> findByCategoryIgnoreCase(String category);

    /** Toàn bộ (id, nội dung câu hỏi) để kiểm tra trùng khi Import Excel bằng một truy vấn duy nhất. */
    @Query("SELECT q.id, q.question FROM InterviewQuestionBank q")
    List<Object[]> findAllIdAndQuestion();

    @Query("SELECT q FROM InterviewQuestionBank q WHERE LOWER(TRIM(q.question)) = LOWER(TRIM(:question))")
    Optional<InterviewQuestionBank> findFirstByQuestionTrimmed(@Param("question") String question);

    /**
     * Tìm câu hỏi theo vị trí, cấp bậc mục tiêu (bắt buộc), tập độ khó cho phép và từ khóa kỹ năng (tùy chọn).
     * Phải giữ CAST(... AS string) cho tham số có thể null: thiếu nó PostgreSQL hiểu null là bytea
     * và báo "function lower(bytea) does not exist".
     */
    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "(CAST(:position AS string) IS NULL OR UPPER(q.targetPositions) LIKE UPPER(CONCAT('%', CAST(:position AS string), '%'))) AND " +
           "q.targetLevel = :targetLevel AND " +
           "q.difficultyLevel IN :difficulties AND " +
           "(CAST(:keyword AS string) IS NULL OR LOWER(q.category) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
           "OR LOWER(q.tags) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
           "OR LOWER(q.question) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')))")
    List<InterviewQuestionBank> findByPositionLevelDifficultyAndKeyword(
            @Param("position") String position,
            @Param("targetLevel") TargetLevel targetLevel,
            @Param("difficulties") Collection<DifficultyLevel> difficulties,
            @Param("keyword") String keyword
    );

    /**
     * Tìm câu hỏi theo vị trí, cấp bậc, tập độ khó và ĐÚNG category (không phân biệt hoa/thường, bỏ khoảng trắng đầu cuối).
     * Dùng khi tìm câu thay thế/dự phòng để không bị đổi chủ đề.
     */
    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "UPPER(q.targetPositions) LIKE UPPER(CONCAT('%', CAST(:position AS string), '%')) AND " +
           "q.targetLevel = :targetLevel AND " +
           "q.difficultyLevel IN :difficulties AND " +
           "LOWER(TRIM(q.category)) = LOWER(TRIM(CAST(:category AS string)))")
    List<InterviewQuestionBank> findByPositionLevelDifficultyAndCategory(
            @Param("position") String position,
            @Param("targetLevel") TargetLevel targetLevel,
            @Param("difficulties") Collection<DifficultyLevel> difficulties,
            @Param("category") String category
    );

    /**
     * Tìm câu hỏi theo vị trí, không phân biệt cấp bậc (dùng cho tra cứu barem RAG).
     */
    @Query("SELECT q FROM InterviewQuestionBank q WHERE " +
           "(CAST(:position AS string) IS NULL OR UPPER(q.targetPositions) LIKE UPPER(CONCAT('%', CAST(:position AS string), '%'))) AND " +
           "q.difficultyLevel IN :difficulties")
    List<InterviewQuestionBank> findByPositionAndDifficulties(
            @Param("position") String position,
            @Param("difficulties") Collection<DifficultyLevel> difficulties
    );

    @Query("SELECT q.targetLevel, COUNT(q) FROM InterviewQuestionBank q GROUP BY q.targetLevel")
    List<Object[]> countGroupByTargetLevel();

    @Query("SELECT q.difficultyLevel, COUNT(q) FROM InterviewQuestionBank q GROUP BY q.difficultyLevel")
    List<Object[]> countGroupByDifficultyLevel();

    @Query("SELECT DISTINCT q.category FROM InterviewQuestionBank q WHERE q.category IS NOT NULL ORDER BY q.category ASC")
    List<String> findDistinctCategories();

    @Query("SELECT DISTINCT UPPER(q.questionType) FROM InterviewQuestionBank q WHERE q.questionType IS NOT NULL ORDER BY UPPER(q.questionType) ASC")
    List<String> findDistinctQuestionTypes();

    @Query("SELECT DISTINCT q.targetPositions FROM InterviewQuestionBank q WHERE q.targetPositions IS NOT NULL")
    List<String> findDistinctTargetPositions();
}
