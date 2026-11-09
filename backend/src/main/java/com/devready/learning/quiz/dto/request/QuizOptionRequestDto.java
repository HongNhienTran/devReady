package com.devready.learning.quiz.dto.request;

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
public class QuizOptionRequestDto {
    private Long id;
    private String content;
    private Boolean isCorrect;
    private Integer orderIndex;
    private String explanation;
}

