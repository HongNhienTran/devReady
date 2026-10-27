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
    private List<String> technicalDetails;
    private String technicalTip;
    private List<String> problemSolvingDetails;
    private String problemSolvingTip;
    private List<String> communicationDetails;
    private String communicationTip;
    private List<String> focusDetails;
    private String focusTip;
    private List<String> attireDetails;
    private String attireTip;
}
