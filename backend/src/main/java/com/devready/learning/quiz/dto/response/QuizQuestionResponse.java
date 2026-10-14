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
    private String answerSummary;
    private String referencesUrl;
    private Integer orderIndex;
    private List<QuizOptionResponse> options;

    public String getShortAnswer() {
        return answerSummary;
    }

    public void setShortAnswer(String shortAnswer) {
        this.answerSummary = shortAnswer;
    }
}