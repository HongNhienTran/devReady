package com.devready.learning.quiz.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class QuizResultResponse {
    private UUID attemptId;
    private Float score;
    private Integer totalQuestions;
    private Integer correctAnswers;
    private Instant submittedAt;
    private String status;
}