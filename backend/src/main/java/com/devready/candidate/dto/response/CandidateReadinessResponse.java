package com.devready.candidate.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandidateReadinessResponse {
    private String selectedPosition;
    private String defaultPositionGoal;
    private int overallReadinessScore;
    private Double forecastScore;
    private Double trendSlope;
    private Double volatility;
    private Integer sessionCount;
    private String trendLabel;
    private String trendConclusion;
    private Double cvScore;
    private Double interviewScore;
    private Double quizScore;
    private Double flashcardMastery;
    private UUID inProgressSessionId;
    private String inProgressPosition;
    private List<String> topMissingSkills;
    private List<DailyTaskItem> dailyTasks;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyTaskItem {
        private String id;
        private String title;
        private String description;
        private String actionPath;
        private String actionLabel;
        private String priority;
    }
}
