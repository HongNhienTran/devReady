package com.devready.learning.quiz.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizOptionResponse {
    private Long id;
    private String content;
    private Boolean isCorrect;
    private Integer orderIndex;
    private String explanation;
}