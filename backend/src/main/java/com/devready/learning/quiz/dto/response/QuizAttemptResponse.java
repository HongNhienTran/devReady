package com.devready.learning.quiz.dto.response;

import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.enums.QuizMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizAttemptResponse {
    private Long id;
    private Long quizId;
    private String quizTitle;
    private String topic;
    private QuizMode mode;
    private Integer durationMinutes;
    private Instant startedAt;
    private AttemptStatus status;
    private Integer currentQuestionIndex;
    private Integer totalQuestions;
    private List<QuizQuestionResponse> questions;
    private List<SavedAnswerItem> savedAnswers;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SavedAnswerItem {
        private Long questionId;
        private Long selectedOptionId;
        private Boolean isMarkedForReview;
        private Boolean isCorrect; // Only returned in practice mode or after submission
    }
}