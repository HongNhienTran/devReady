package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminAiInsightsResponse {
    private boolean aiGenerated;
    private String generatedAt;
    private List<String> executiveSummary;
    private List<SkillGapItem> skillGaps;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillGapItem {
        private String skillName;
        private long cvMissingCount;
        private long questionBankCount;
        private long flashcardCount;
        private long quizCount;
        private String severity; // HIGH | MEDIUM | LOW
        private String recommendation;
    }
}
