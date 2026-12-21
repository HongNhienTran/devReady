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
public class CandidateRoadmapResponse {

    private UUID cvId;
    private String cvFileName;
    private String targetPosition;
    private String targetLevel;
    private Integer estimatedWeeks;
    private Integer currentAlignmentScore;
    private String summary;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private List<RoadmapPhase> phases;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoadmapPhase {
        private Integer stepOrder;
        private String phaseTitle;
        private String durationLabel;
        private String priority;
        private String goal;
        private List<String> focusSkills;
        private List<String> actionItems;
        private List<RecommendedResource> resources;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedResource {
        private String type; // FLASHCARD | QUIZ | QUICK_DRILL | CV_EDITOR
        private String title;
        private String actionPath;
    }
}
