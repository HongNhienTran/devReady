package com.devready.learning.quiz.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
public class QuizAnswerRequest {

    @NotNull(message = "questionId không được để trống")
    private UUID questionId;

    @NotNull(message = "selectedOptionId không được để trống")
    private UUID selectedOptionId;
}