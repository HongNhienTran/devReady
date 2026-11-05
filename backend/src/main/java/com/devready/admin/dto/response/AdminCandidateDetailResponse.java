package com.devready.admin.dto.response;

import lombok.*;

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
    private String positionGoal;
    private String address;
    private String bio;
    private String education;
    private String experience;
    private Instant createdAt;
    private Instant reengagementSentAt;
    private Boolean emailVerified;

    private CandidateStatsSummary stats;
    private List<CandidateInterviewSummary> interviews;
    private List<CandidateCvSummary> cvs;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateStatsSummary {
        private int totalInterviews;
        private int completedInterviews;
        private Float avgInterviewScore;
        private int totalCvEvaluations;
        private Integer bestAtsScore;
        private int completedQuizzes;
        private Float avgQuizScore;
        private int masteredFlashcards;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateInterviewSummary {
        private UUID id;
        private String position;
        private String level;
        private String mode;
        private String status;
        private Float overallScore;
        private String duration;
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
        private String targetRole;
        private Integer matchScore;
        private int missingKeywordsCount;
        private Instant uploadedAt;
    }
}
