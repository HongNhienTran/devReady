package com.devready.admin.dto.response;

import lombok.*;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminLearnerDetailResponse {
    private UUID id;
    private String fullName;
    private String email;
    private String avatar;
    private String targetPosition;
    private int streak;
    private int activeDaysInLast28Days;
    private List<Integer> activityHeatmap;
    private List<StudiedSetItem> studiedSets;
    private List<RecentQuizItem> recentQuizzes;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StudiedSetItem {
        private String title;
        private String topic;
        private int cardsLearned;
        private int totalCards;
        private String mastery;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentQuizItem {
        private String name;
        private double score;
        private String date;
        private String level;
    }
}
