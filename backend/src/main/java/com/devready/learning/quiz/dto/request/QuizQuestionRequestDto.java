package com.devready.learning.quiz.dto.request;

import jakarta.validation.Valid;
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
public class QuizQuestionRequestDto {
    private Long id;
    private String questionText;
    private String content;
    private String codeSnippet;
    private String explanation;
    private String answerSummary;
    private String referencesUrl;
    private Integer orderIndex;
    @Valid
    private List<QuizOptionRequestDto> options;

    public String getContent() {
        if (content != null && !content.isBlank()) return content;
        return questionText;
    }

    public String getAnswerSummary() {
        if (answerSummary != null && !answerSummary.isBlank()) return answerSummary;
        return explanation;
    }
}

