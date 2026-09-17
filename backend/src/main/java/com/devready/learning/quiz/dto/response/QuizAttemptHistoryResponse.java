package com.devready.learning.quiz.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class QuizAttemptHistoryResponse {
    private UUID id;
    private UUID quizId;
    private String quizTitle;
    private String topic;
    private Float score;
    private Integer totalQuestions;
    private Integer correctAnswers;
    private Integer durationMinutes;
    private String status;
    private Instant startedAt;
    private Instant submittedAt;
}
