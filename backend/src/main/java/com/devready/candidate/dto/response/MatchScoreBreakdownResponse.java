package com.devready.candidate.dto.response;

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
public class MatchScoreBreakdownResponse {

    private Integer overallScore;
    private Float cvScore;
    private Double interviewScore;
    private Double quizScore;
    private Double flashcardMastery;
    private Double learningScore;
    private Double realityGap;
    private Double penalty;
    private String formulaDescription;
    private Boolean hasCv;
    private Boolean hasInterview;
    private Boolean hasLearning;
    private String ratingLabel;
    private String evaluationSummary;
}
