package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardStatsResponse {

    // 1. Overview KPIs
    private long totalUsers;
    private long totalCandidates;
    private long activeCandidatesToday;
    private long totalInterviews;
    private long completedInterviews;
    private long inProgressInterviews;
    private long cancelledInterviews;
    private double interviewCompletionRate;
    private long totalCvEvaluations;
    private long totalUploadedCvs;
    private double averageScore;
    private long totalAssessedSessions;

    // 2. Learning Resource Totals
    private long totalQuizQuestions;
    private long totalFlashcardSets;
    private long totalFlashcards;

    // 3. Position Distribution (by interview sessions)
    private List<PositionDistributionItem> positionDistribution;
    private Map<String, Long> roleDistribution; // Backwards compatibility

    // 4. Score Distribution (Mutually exclusive tiers)
    private List<ScoreTierItem> scoreDistribution;

    // 5. 5 Core Competencies (Pillar averages)
    private List<CompetencyScoreItem> competencyScores;
    private String lowestCompetencyName;
    private double lowestCompetencyScore;

    // 6. Activity Trends (Real time series)
    private List<TrendDataPoint> trend7d;
    private List<TrendDataPoint> trend30d;
    private List<TrendDataPoint> trend90d;

    // 7. Recent Activities
    private List<RecentActivityItem> recentActivities;

    // 8. Zombie Sessions Management
    private long initializedZombiesCount;
    private long overdueInProgressCount;
    private long totalZombieSessions;
    private List<ZombieSessionItem> zombieSessions;

    // 9. Action Center / Todos & Alerts
    private List<ActionTodoItem> actionTodos;

    public List<ActionTodoItem> getTodos() {
        return actionTodos;
    }

    public void setTodos(List<ActionTodoItem> todos) {
        this.actionTodos = todos;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PositionDistributionItem {
        private String position;
        private long count;
        private double percentage;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScoreTierItem {
        private String tierKey;
        private String label;
        private String range;
        private long count;
        private double percentage;
        private String color;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CompetencyScoreItem {
        private String key;
        private String name;
        private double score;
        private long assessedCount;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrendDataPoint {
        private String label;
        private String date;
        private long interviews;
        private long cvs;
    }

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

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ZombieSessionItem {
        private UUID id;
        private String candidateName;
        private String candidateEmail;
        private String position;
        private String level;
        private String status;
        private String interviewType;
        private String stuckReason;
        private Instant createdAt;
        private Instant startedAt;
        private Integer durationMinutes;
        private long stuckDurationMinutes;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActionTodoItem {
        private String id;
        private String severity; // WARNING, INFO, DANGER
        private String category; // AI_PIPELINE, INTERVIEW, etc.
        private String title;
        private String description;
        private int count;
        private String actionLabel;
        private String actionUrl;
    }
}
