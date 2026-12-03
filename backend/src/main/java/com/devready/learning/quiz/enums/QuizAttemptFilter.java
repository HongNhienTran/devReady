package com.devready.learning.quiz.enums;

/**
 * Bộ lọc danh sách Quiz theo trạng thái làm bài của người dùng hiện tại.
 * <ul>
 *     <li>NOT_ATTEMPTED: chưa có lượt nộp bài (COMPLETED) nào — kể cả khi đang làm dở.</li>
 *     <li>FAILED: đã nộp bài nhưng chưa lượt nào đạt điểm qua.</li>
 *     <li>PASSED: có ít nhất một lượt nộp bài đạt điểm qua.</li>
 * </ul>
 */
public enum QuizAttemptFilter {
    ALL,
    NOT_ATTEMPTED,
    FAILED,
    PASSED;

    public static QuizAttemptFilter fromParam(String raw) {
        if (raw == null || raw.isBlank()) {
            return ALL;
        }
        try {
            return valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return ALL;
        }
    }
}
