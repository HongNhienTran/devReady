package com.devready.admin.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminLearningMonitorStatsResponse {
    private long activeStreakCandidates;
    private long totalFlashcardsReviewed;
    private long quizzesCompleted;
    private double averageQuizScore;
    private double retentionRate;
}
