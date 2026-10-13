package com.devready.ai.interview.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeneratedQuestionDto {
    private Integer orderIndex;
    private String content;
    private String questionType; // WARM_UP, TECHNICAL, SITUATIONAL, BEHAVIORAL, WRAP_UP
    private String category;
    private String expectedKeywords;
    private String sampleAnswer;

    // Các trường nâng cao hỗ trợ module, competency, rubric và thời lượng
    private String module; // FUNDAMENTALS, PROBLEM_SOLVING, CODE_READING, DEBUGGING, CODING, TESTING, PROJECT_EXPERIENCE, LEARNING_OWNERSHIP
    private String competency;
    private Double estimatedDurationMinutes;
    private String rubric;
    private String difficulty; // CƠ BẢN / TRUNG BÌNH
    private String followUpQuestion;
    private String source; // QUESTION_BANK / LLM_GENERATED
}
