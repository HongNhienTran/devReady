package com.devready.learning.quiz.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class QuizAttemptResponse {
    private UUID id;
    private UUID quizId;
    private Instant startedAt;
    private String status;
    private Integer currentQuestionIndex;
    private List<QuizQuestionResponse> questions;
}