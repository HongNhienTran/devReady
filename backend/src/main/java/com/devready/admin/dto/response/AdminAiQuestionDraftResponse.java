package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminAiQuestionDraftResponse {
    private String question;
    private String answerDetail;
    private String category;
    private String expectedKeywords;
    private String codeExamples;
    /** Cấp bậc mục tiêu: INTERN | FRESHER */
    private String targetLevel;
    /** Độ khó: BASIC | INTERMEDIATE | ADVANCED */
    private String difficultyLevel;
}
