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
    private String targetPosition;
    private String targetLevel;
    private String targetTechStack;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> suggestions;
    private List<String> bulletPointRewrites;
    private Instant analyzedAt;
}
