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
}
