package com.devready.resume.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class AtsEvaluationResultDto {

    private Float overallScore;        // Điểm tổng thể 0 - 100
    private Float formatScore;         // 1. Format & Parsing Compatibility (20%)
    private Float skillsScore;         // 2. Hard Skills & Keyword Match (35%)
    private Float experienceScore;     // 3. Experience & Project Relevance (30%)
    private Float impactScore;         // 4. Action Verbs & Metrics Impact (15%)
    private String matchLevel;         // HIGH, MEDIUM, LOW

    private String suggestedJob;       // Vị trí dự đoán phù hợp nhất qua KNN Classifier
    private Float cosineScore;         // Điểm số tương đồng ngữ nghĩa TF-IDF Cosine
    private Float techMatchPercentage; // Tỷ lệ phần trăm khớp công nghệ

    private List<String> matchedSkills;
    private List<String> missingSkills;

    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> suggestions;

    private List<String> bulletPointRewrites; // Gợi ý viết lại theo Google XYZ Formula
    private List<String> suggestedQuestions;  // Bộ câu hỏi phỏng vấn gợi ý cá nhân hóa
}
