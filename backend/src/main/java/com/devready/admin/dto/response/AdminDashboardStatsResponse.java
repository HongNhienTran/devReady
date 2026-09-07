package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardStatsResponse {

    private long totalUsers;
    private long totalCandidates;
    private long activeCandidatesToday;
    private long totalInterviews;
    private long completedInterviews;
    private long totalCvEvaluations;
    private double averageScore;
    private Map<String, Long> roleDistribution;
    private List<RecentActivityItem> recentActivities;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentActivityItem {
        private String id;
        private String type; // INTERVIEW, CV_EVALUATION, USER_REGISTRATION
        private String title;
        private String description;
        private String timestamp;
        private String userEmail;
    }
}
