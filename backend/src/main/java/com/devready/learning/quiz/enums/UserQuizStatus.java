package com.devready.learning.quiz.enums;

/**
 * Trạng thái làm bài của người dùng hiện tại đối với một Quiz, trả kèm trong QuizResponse.
 * Ưu tiên: PASSED > FAILED > IN_PROGRESS > NOT_ATTEMPTED.
 */
public enum UserQuizStatus {
    NOT_ATTEMPTED,
    IN_PROGRESS,
    FAILED,
    PASSED
}
