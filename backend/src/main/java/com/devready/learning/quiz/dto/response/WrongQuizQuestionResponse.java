package com.devready.learning.quiz.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WrongQuizQuestionResponse {
    private Long questionId;
    private Long quizId;
    private String quizTitle;
    private String content;
    private String codeSnippet;
    private String answerSummary;
    private Long lastSelectedOptionId;
    private List<WrongOptionItem> options;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WrongOptionItem {
        private Long id;
        private String content;
        private Boolean isCorrect;
        private String explanation;
    }
}
