package com.devready.learning.quiz.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class QuizQuestionResponse {
    private UUID id;
    private String content;
    private String explanation;
    private Integer orderIndex;
    private List<QuizOptionResponse> options;
}