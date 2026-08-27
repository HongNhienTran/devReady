package com.devready.ai.interview.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewReportResult {
    private Float overallScore;
    private Float technicalScore;
    private Float problemSolvingScore;
    private Float communicationScore;
    private Float confidenceScore;
    private String recommendation; // STRONG_HIRE, HIRE, TRAIN_MORE, NO_HIRE
    private List<String> strengths;
    private List<String> weaknesses;
    private String overallSummary;
    private List<String> starBreakdown;
    private List<String> actionPlan;
}
