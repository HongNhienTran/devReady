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
public class AdminInterviewDetailResponse {

    private UUID id;
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String position;
    private String targetLevel;
    private String interviewType;
    private String status;
    private Instant startedAt;
    private Instant endedAt;
    private Long durationSeconds;

    private List<QuestionDetail> questions;
    private EvaluationReport evaluation;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionDetail {
        private UUID id;
        private Integer orderIndex;
        private String stage;
        private String content;
        private String answer;
        private Float score;
        private String feedback;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EvaluationReport {
        private Float overallScore;
        private Float technicalScore;
        private Float problemSolvingScore;
        private Float communicationScore;
        private Float confidenceScore;
        private Float focusScore;
        private Float attireScore;
        private String recommendation;
        private String summary;
    }
}
