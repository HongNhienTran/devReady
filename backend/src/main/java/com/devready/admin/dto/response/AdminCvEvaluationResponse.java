package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCvEvaluationResponse {

    private UUID id;
    private UUID cvId;
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String fileName;
    private String fileUrl;
    private String fileType;
    private Long fileSize;

    // Scores
    private Float score;
    private Float formatScore;
    private Float skillsScore;
    private Float experienceScore;
    private Float impactScore;
    private Float cosineScore;
    private Float techMatchPercentage;

    // Analysis Fields
    private String targetPosition;
    private String targetLevel;
    private String targetTechStack;
    private String matchedSkills;
    private String missingSkills;
    private String matchLevel;
    private String suggestedJob;
    private String strengths;
    private String weaknesses;
    private String suggestions;

    private Instant analyzedAt;
}
