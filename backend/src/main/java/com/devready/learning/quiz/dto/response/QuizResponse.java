package com.devready.learning.quiz.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class QuizResponse {
    private UUID id;
    private String title;
    private String topic;
    private Integer duration;
    private Instant createdAt;
    private Instant updatedAt;
    private List<QuizQuestionResponse> questions;
}