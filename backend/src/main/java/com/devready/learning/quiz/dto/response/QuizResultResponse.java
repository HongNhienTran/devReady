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
public class QuizResultResponse {
    private Long attemptId;
    private Long quizId;
    private String quizTitle;
    private String topic;
    private QuizMode mode;
    private Float score;
    private Integer passingScore;
    private Boolean isPassed;
    private Integer totalQuestions;
    private Integer totalCorrect;
    private Integer durationSeconds;
    private Instant startedAt;
    private Instant submittedAt;
    private AttemptStatus status;
    private List<QuestionReviewItem> questionReviews;

    public Integer getTimeSpentSeconds() {
        return durationSeconds;
    }

    public void setTimeSpentSeconds(Integer timeSpentSeconds) {
        this.durationSeconds = timeSpentSeconds;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionReviewItem {
        private Long questionId;
        private String content;
        private String codeSnippet;
        private String answerSummary;
        private String referencesUrl;
        private Integer orderIndex;
        private Long selectedOptionId;
        private Long correctOptionId;
        private Boolean isCorrect;
        private Boolean isMarkedForReview;
        private List<QuizOptionResponse> options;

        public String getShortAnswer() {
            return answerSummary;
        }

        public void setShortAnswer(String shortAnswer) {
            this.answerSummary = shortAnswer;
        }
    }
}
