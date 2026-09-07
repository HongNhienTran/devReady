package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCandidateDetailResponse {

    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private String avatar;
    private String status;
    private String careerGoal;
    private String positionGoal;
    private String education;
    private String experience;
    private Instant createdAt;

    private List<CandidateInterviewSummary> interviews;
    private List<CandidateCvSummary> cvs;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateInterviewSummary {
        private UUID id;
        private String position;
        private String level;
        private String status;
        private Float overallScore;
        private Instant createdAt;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateCvSummary {
        private UUID id;
        private String originalFileName;
        private Integer matchScore;
        private Instant uploadedAt;
    }
}
