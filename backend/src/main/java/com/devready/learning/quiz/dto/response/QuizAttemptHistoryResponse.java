package com.devready.learning.quiz.dto.response;

import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.enums.QuizMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizAttemptHistoryResponse {
    private Long id;
    private Long quizId;
    private String quizTitle;
    private String topic;
    private QuizMode mode;
    private Float score;
    private Integer passingScore;
    private Boolean isPassed;
    private Integer totalQuestions;
    private Integer totalCorrect;
    private Integer durationMinutes;
    private Integer durationSeconds;
    private AttemptStatus status;
    private Instant startedAt;
    private Instant submittedAt;

    public Integer getTimeSpentSeconds() {
        return durationSeconds;
    }

    public void setTimeSpentSeconds(Integer timeSpentSeconds) {
        this.durationSeconds = timeSpentSeconds;
    }
}
