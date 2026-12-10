package com.devready.learning.quiz.enums;

import org.springframework.data.domain.Sort;

/**
 * Các kiểu sắp xếp danh sách Quiz phía server. Luôn có khóa phụ (createdAt, id) để phân trang ổn định.
 */
public enum QuizSortOption {
    NEWEST,
    DURATION_ASC,
    QUESTIONS_DESC,
    TITLE_ASC;

    private static final Sort TIE_BREAKER = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    public static QuizSortOption fromParam(String raw) {
        if (raw == null || raw.isBlank()) {
            return NEWEST;
        }
        try {
            return valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return NEWEST;
        }
    }

    public Sort toSort() {
        return switch (this) {
            case DURATION_ASC -> Sort.by(Sort.Order.asc("durationMinutes")).and(TIE_BREAKER);
            case QUESTIONS_DESC -> Sort.by(Sort.Order.desc("totalQuestions")).and(TIE_BREAKER);
            case TITLE_ASC -> Sort.by(Sort.Order.asc("title").ignoreCase()).and(TIE_BREAKER);
            case NEWEST -> TIE_BREAKER;
        };
    }
}
