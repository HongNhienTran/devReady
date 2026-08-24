package com.devready.resume.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AtsEvaluationResultDto {

    private Float overallScore;        // Điểm tổng thể 0 - 100
    private Float formatScore;         // 1. Format & Parsing Compatibility (20%)
    private Float skillsScore;         // 2. Hard Skills & Keyword Match (35%)
    private Float experienceScore;     // 3. Experience & Project Relevance (30%)
    private Float impactScore;         // 4. Action Verbs & Metrics Impact (15%)
    private String matchLevel;         // HIGH, MEDIUM, LOW

    private List<String> matchedSkills;
    private List<String> missingSkills;

    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> suggestions;

    private List<String> bulletPointRewrites; // Gợi ý viết lại theo Google XYZ Formula
}
