package com.devready.ai.interview.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnswerEvaluationResult {
    private Float score;
    private String feedback;
    private String suggestedAnswer;
    private String polishedAnswer;
    private String keyImprovements;
    private String followUpQuestion;
    private Boolean hasFollowUp;
}
