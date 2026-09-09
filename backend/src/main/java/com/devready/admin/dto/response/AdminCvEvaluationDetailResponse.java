package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCvEvaluationDetailResponse {

    private UUID id;
    private UUID cvId;
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String candidatePhone;
    private String candidateAvatar;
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

    // Target
    private String targetPosition;
    private String targetLevel;
    private String targetTechStack;

    // Matched/Missing
    private List<String> matchedSkillsList;
    private List<String> missingSkillsList;
    private String matchLevel;
    private String suggestedJob;

    // Rich Feedback
    private String strengths;
    private String weaknesses;
    private String suggestions;
    private String bulletPointRewrites;
    private String suggestedQuestions;

    private Instant analyzedAt;
}
