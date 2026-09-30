package com.devready.learning.quiz.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class QuizAnswerRequest {

    @NotNull(message = "questionId không được để trống")
    private Long questionId;

    private Long selectedOptionId;

    private Boolean isMarkedForReview;

    private Integer currentQuestionIndex;
}