package com.devready.resume.dto.response;

import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvAnalysisResponse {

    private UUID id;
    private UUID cvId;
    private Float overallScore;
    private Float formatScore;
    private Float skillsScore;
    private Float experienceScore;
    private Float impactScore;
    private String matchLevel;

    private String suggestedJob;
    private Float cosineScore;
    private Float techMatchPercentage;
    private Boolean hasJd;

    private String targetPosition;
    private String targetLevel;
    private String targetTechStack;
    private String jobDescription;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private List<String> matchedSoftSkills;
    private List<String> missingSoftSkills;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> suggestions;
    private List<String> bulletPointRewrites;
    private List<String> suggestedQuestions;
    private Instant analyzedAt;
}
