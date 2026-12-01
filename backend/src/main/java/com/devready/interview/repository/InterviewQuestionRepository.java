package com.devready.interview.repository;

import com.devready.interview.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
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

    /** Đếm số câu hỏi chính của từng phiên (không tính câu dự phòng reserve) */
    @Query("SELECT q.session.id, COUNT(q) FROM InterviewQuestion q WHERE q.session.id IN :sessionIds AND q.isReserve = false GROUP BY q.session.id")
    List<Object[]> countQuestionsBySessionIds(@Param("sessionIds") Collection<UUID> sessionIds);
}
