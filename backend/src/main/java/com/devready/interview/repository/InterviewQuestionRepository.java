package com.devready.interview.repository;

import com.devready.interview.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, UUID> {

    List<InterviewQuestion> findBySessionIdOrderByOrderIndexAsc(UUID sessionId);

    /** Chỉ lấy câu hỏi chính (không bao gồm câu dự phòng reserve) */
    @Query("SELECT q FROM InterviewQuestion q WHERE q.session.id = :sessionId AND q.isReserve = false ORDER BY q.orderIndex ASC")
    List<InterviewQuestion> findActiveBySessionIdOrderByOrderIndexAsc(@Param("sessionId") UUID sessionId);

    /** Tìm câu dự phòng TRUNG BÌNH cho một category cụ thể trong phiên */
    @Query("SELECT q FROM InterviewQuestion q WHERE q.session.id = :sessionId AND q.isReserve = true AND LOWER(q.category) LIKE LOWER(CONCAT('%', :category, '%'))")
    List<InterviewQuestion> findReserveBySessionIdAndCategory(@Param("sessionId") UUID sessionId, @Param("category") String category);

    /** Lấy tất cả câu dự phòng của phiên (theo thứ tự orderIndex) */
    @Query("SELECT q FROM InterviewQuestion q WHERE q.session.id = :sessionId AND q.isReserve = true ORDER BY q.orderIndex ASC")
    List<InterviewQuestion> findAllReserveBySessionId(@Param("sessionId") UUID sessionId);

    Optional<InterviewQuestion> findFirstBySessionIdOrderByOrderIndexDesc(UUID sessionId);

    @Query("SELECT q.session.id, COUNT(q) FROM InterviewQuestion q WHERE q.session.id IN :sessionIds GROUP BY q.session.id")
    List<Object[]> countQuestionsBySessionIds(@Param("sessionIds") Collection<UUID> sessionIds);

    @Query("SELECT COUNT(DISTINCT q.category) FROM InterviewQuestion q WHERE q.category IS NOT NULL AND q.category != ''")
    long countDistinctCategories();

    @Query("SELECT COUNT(DISTINCT q.module) FROM InterviewQuestion q WHERE q.module IS NOT NULL AND q.module != ''")
    long countDistinctModules();
}
