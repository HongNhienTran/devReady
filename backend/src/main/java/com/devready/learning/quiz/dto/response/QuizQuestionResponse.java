package com.devready.learning.quiz.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizQuestionResponse {
    private Long id;
    private String content;
    private String codeSnippet;
    private String shortAnswer;
    private String referencesUrl;
    private String explanation;
    private Integer orderIndex;
    private List<QuizOptionResponse> options;
}