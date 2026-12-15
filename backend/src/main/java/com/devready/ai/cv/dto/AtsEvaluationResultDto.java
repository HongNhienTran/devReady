package com.devready.ai.cv.dto;

import com.devready.common.util.FlexibleStringListDeserializer;
import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class AtsEvaluationResultDto {

    @JsonAlias({"overall_score", "score", "total_score"})
    private Float overallScore;        // Điểm tổng thể 0 - 100

    @JsonAlias({"format_score", "formatCompatibility", "format_compatibility_score"})
    private Float formatScore;         // 1. Format & Parsing Compatibility (20%)

    @JsonAlias({"skills_score", "hardSkillsScore", "skills_match_score"})
    private Float skillsScore;         // 2. Hard Skills & Keyword Match (35%)

    @JsonAlias({"experience_score", "experienceRelevanceScore", "experience_relevance_score"})
    private Float experienceScore;     // 3. Experience & Project Relevance (30%)

    @JsonAlias({"impact_score", "actionVerbsScore", "impact_metrics_score"})
    private Float impactScore;         // 4. Action Verbs & Metrics Impact (15%)

    @JsonAlias({"match_level", "level"})
    private String matchLevel;         // HIGH, MEDIUM, LOW

    @JsonAlias({"suggested_job"})
    private String suggestedJob;       // Vị trí phù hợp nhất (thuộc enum Position) do AI/pgvector gợi ý
    private Float cosineScore;         // Điểm tương đồng ngữ nghĩa Vector Embedding (ONNX Cosine)
    private Float techMatchPercentage; // Tỷ lệ phần trăm khớp công nghệ
    private Boolean hasJd;             // true nếu ứng viên có cung cấp JD cụ thể

    @JsonAlias({"matched_skills", "skills_matched"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> matchedSkills;

    @JsonAlias({"missing_skills", "skills_missing"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> missingSkills;

    @JsonAlias({"matched_soft_skills", "soft_skills_matched", "matchedSoftSkills"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> matchedSoftSkills;

    @JsonAlias({"missing_soft_skills", "soft_skills_missing", "missingSoftSkills"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> missingSoftSkills;

    @JsonAlias({"strengths", "strong_points", "pros"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> strengths;

    @JsonAlias({"weaknesses", "weak_points", "cons", "areas_for_improvement"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> weaknesses;

    @JsonAlias({"suggestions", "recommendations", "action_items"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> suggestions;

    @JsonAlias({"bullet_point_rewrites", "rewrites", "google_xyz", "googleXYZ", "bulletPoints", "bullet_points"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> bulletPointRewrites; // Gợi ý viết lại theo Google XYZ Formula

    @JsonAlias({"suggested_questions", "questions", "interview_questions", "suggestedQuestions"})
    @JsonDeserialize(using = FlexibleStringListDeserializer.class)
    private List<String> suggestedQuestions;  // Bộ câu hỏi phỏng vấn gợi ý cá nhân hóa
}
