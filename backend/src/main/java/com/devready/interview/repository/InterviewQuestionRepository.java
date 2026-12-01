package com.devready.interview.repository;

import com.devready.interview.entity.InterviewQuestion;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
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

    /** Khóa dòng câu hỏi đến hết giao dịch, để hai lần nộp đồng thời của cùng một câu được xử lý lần lượt. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM InterviewQuestion q WHERE q.id = :id")
    Optional<InterviewQuestion> lockById(@Param("id") UUID id);

    /** Chỉ lấy câu hỏi chính (không bao gồm câu dự phòng reserve) */
    @Query("SELECT q FROM InterviewQuestion q WHERE q.session.id = :sessionId AND q.isReserve = false ORDER BY q.orderIndex ASC")
    List<InterviewQuestion> findActiveBySessionIdOrderByOrderIndexAsc(@Param("sessionId") UUID sessionId);

    /** Tìm câu dự phòng TRUNG BÌNH cho một category cụ thể trong phiên */
    @Query("SELECT q FROM InterviewQuestion q WHERE q.session.id = :sessionId AND q.isReserve = true AND LOWER(q.category) LIKE LOWER(CONCAT('%', :category, '%'))")
    List<InterviewQuestion> findReserveBySessionIdAndCategory(@Param("sessionId") UUID sessionId, @Param("category") String category);

    /** Nội dung các câu hỏi chính của những phiên cho trước, dùng để tránh hỏi lại ở phiên mới. */
    @Query("SELECT q.content FROM InterviewQuestion q WHERE q.session.id IN :sessionIds AND q.isReserve = false")
    List<String> findActiveContentsBySessionIds(@Param("sessionIds") Collection<UUID> sessionIds);

    /** Đếm số câu hỏi chính của từng phiên (không tính câu dự phòng reserve) */
    @Query("SELECT q.session.id, COUNT(q) FROM InterviewQuestion q WHERE q.session.id IN :sessionIds AND q.isReserve = false GROUP BY q.session.id")
    List<Object[]> countQuestionsBySessionIds(@Param("sessionIds") Collection<UUID> sessionIds);
}
