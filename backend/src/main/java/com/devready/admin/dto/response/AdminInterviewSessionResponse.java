package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminInterviewSessionResponse {

    private UUID id;
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String position;
    private String targetLevel;
    private String interviewType;
    private String status;
    private int totalQuestions;
    private int answeredQuestions;
    private Float overallScore;
    private Long durationSeconds;
    private String aiFeedbackSummary;
    private Instant createdAt;
    private Instant updatedAt;
}
