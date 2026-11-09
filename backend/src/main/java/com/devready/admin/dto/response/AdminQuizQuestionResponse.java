package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuizQuestionResponse {

    private Long id;
    private Long quizId;
    private String technology;
    private String level;
    private String questionText;
    private String answerSummary;
    private String codeSnippet;
    private String targetPositions;
    private List<String> tags;
    private List<QuizOptionItemDto> options;
    private Integer correctOptionIndex;
    private Instant createdAt;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuizOptionItemDto {
        private Long id;
        private String content;
        private Boolean isCorrect;
        private Integer orderIndex;
    }
}
