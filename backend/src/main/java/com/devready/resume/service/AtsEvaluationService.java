package com.devready.resume.service;

import com.devready.ai.service.AiService;
import com.devready.ai.cv.CvStructureAnalyzer;
import com.devready.ai.cv.ExpertFeedbackEngine;
import com.devready.ai.cv.QuestionBank;
import com.devready.ai.cv.TechStackMatcher;
import com.devready.ai.ml.KnnClassifier;
import com.devready.ai.nlp.CosineSimilarity;
import com.devready.ai.nlp.TextPreprocessor;
import com.devready.ai.nlp.TfidfVectorizer;
import com.devready.resume.dto.response.AtsEvaluationResultDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Dịch vụ chấm điểm và phân tích CV chuẩn ATS kết hợp Hybrid AI (NLP + KNN + TF-IDF + Local LLM / Expert System)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AtsEvaluationService {

    private final AiService aiService;

    /**
     * Đánh giá CV toàn diện đối soát với vị trí, cấp bậc và Tech Stack mục tiêu
     */
    public AtsEvaluationResultDto evaluateResume(String extractedText, String position, String level, String techStack, String jobDescription) {
        log.info(">>> [AtsEvaluationService] Bắt đầu đánh giá CV cho vị trí: {} | Cấp bậc: {}", position, level);

        String safeCvText = (extractedText == null) ? "" : extractedText;
        String safeJdText = (jobDescription == null) ? "" : jobDescription;

        // 1. Tiền xử lý văn bản CV và JD qua TextPreprocessor
        List<String> cvTokens = TextPreprocessor.preprocess(safeCvText);
        List<String> jdTokens = TextPreprocessor.preprocess(safeJdText);

        // 2. Tính toán độ tương đồng Cosine Similarity giữa CV và JD (nếu có JD)
        double cosineScore = 0.0;
        if (!jdTokens.isEmpty()) {
            Map<String, double[]> vectors = TfidfVectorizer.vectorize(cvTokens, jdTokens);
            double[] cvVector = vectors.get("CV");
            double[] jdVector = vectors.get("JD");
            cosineScore = CosineSimilarity.calculate(cvVector, jdVector);
        } else {
            // Nếu không có JD, tính Cosine Similarity giữa CV và tập từ khóa của vị trí
            List<String> positionTokens = TextPreprocessor.preprocess(position + " " + (techStack != null ? techStack : ""));
            if (!positionTokens.isEmpty()) {
                Map<String, double[]> vectors = TfidfVectorizer.vectorize(cvTokens, positionTokens);
                double[] cvVector = vectors.get("CV");
                double[] posVector = vectors.get("JD");
                cosineScore = CosineSimilarity.calculate(cvVector, posVector);
            }
        }

        // 3. Phân loại vị trí phù hợp nhất bằng thuật toán KNN Classifier
        List<KnnClassifier.ClassificationResult> classificationResults = KnnClassifier.classify(cvTokens);
        String suggestedJob = "Chưa xác định";
        if (!classificationResults.isEmpty()) {
            suggestedJob = classificationResults.get(0).getJobTitle();
        }

        // 4. So khớp công nghệ (Tech Stack Matcher)
        List<String> userTechStack = new ArrayList<>();
        if (techStack != null && !techStack.isBlank()) {
            userTechStack.addAll(Arrays.stream(techStack.split("[,;+]"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }
        TechStackMatcher.MatchResult techMatch = TechStackMatcher.match(cvTokens, safeJdText.isEmpty() ? position : safeJdText, userTechStack);

        // 5. Phân tích cấu trúc CV (CvStructureAnalyzer)
        CvStructureAnalyzer.StructureAnalysisResult structure = CvStructureAnalyzer.analyze(safeCvText);

        // 6. Lấy ngân hàng câu hỏi phỏng vấn theo các công nghệ đã khớp
        List<String> suggestedQuestions = QuestionBank.getQuestions(techMatch.getMatchedSkills());

        // 7. Thử kích hoạt LLM Reasoning nếu AI Gateway khả dụng
        if (aiService.isAvailable()) {
            AtsEvaluationResultDto llmResult = evaluateWithLlm(safeCvText, position, level, techStack, jobDescription);
            if (llmResult != null) {
                // Ghép nối các chỉ số phân tích máy học & ngân hàng câu hỏi
                llmResult.setSuggestedJob(suggestedJob);
                llmResult.setCosineScore((float) Math.round(cosineScore * 100.0 * 10.0) / 10.0f);
                llmResult.setTechMatchPercentage((float) Math.round(techMatch.getMatchPercentage() * 10.0) / 10.0f);
                if (llmResult.getMatchedSkills() == null || llmResult.getMatchedSkills().isEmpty()) {
                    llmResult.setMatchedSkills(new ArrayList<>(techMatch.getMatchedSkills()));
                }
                if (llmResult.getMissingSkills() == null || llmResult.getMissingSkills().isEmpty()) {
                    llmResult.setMissingSkills(new ArrayList<>(techMatch.getMissingSkills()));
                }
                if (llmResult.getSuggestedQuestions() == null || llmResult.getSuggestedQuestions().isEmpty()) {
                    llmResult.setSuggestedQuestions(suggestedQuestions);
                }
                return llmResult;
            }
        }

        // 8. Chạy Hệ chuyên gia cục bộ (ExpertFeedbackEngine) nếu LLM không khả dụng
        log.info(">>> [AtsEvaluationService] Sử dụng Hệ chuyên gia cục bộ (ExpertFeedbackEngine).");
        ExpertFeedbackEngine.FeedbackResult feedback = ExpertFeedbackEngine.generateFeedback(
                cosineScore, techMatch, structure, suggestedJob, position, level
        );

        float formatScore = Math.min(100f, Math.max(40f, 100f - (structure.getMissingSections().size() * 18f)));
        float skillsScore = (float) Math.round(techMatch.getMatchPercentage() * 10.0) / 10.0f;
        float experienceScore = (float) Math.min(100.0, Math.max(50.0, cosineScore * 100.0 + (structure.isHasProjects() ? 20.0 : 0.0)));
        float impactScore = (float) Math.min(100.0, Math.max(40.0, 50.0 + (structure.getFoundSoftSkills().size() * 10.0)));
        float overallScore = (float) feedback.getFinalScore();
        String matchLevel = overallScore >= 80f ? "HIGH" : overallScore >= 60f ? "MEDIUM" : "LOW";

        List<String> bulletPointRewrites = generateGoogleXyzRewrites(new ArrayList<>(techMatch.getMatchedSkills()), position);

        return AtsEvaluationResultDto.builder()
                .overallScore(overallScore)
                .formatScore(formatScore)
                .skillsScore(skillsScore)
                .experienceScore(experienceScore)
                .impactScore(impactScore)
                .matchLevel(matchLevel)
                .suggestedJob(suggestedJob)
                .cosineScore((float) Math.round(cosineScore * 100.0 * 10.0) / 10.0f)
                .techMatchPercentage((float) Math.round(techMatch.getMatchPercentage() * 10.0) / 10.0f)
                .matchedSkills(new ArrayList<>(techMatch.getMatchedSkills()))
                .missingSkills(new ArrayList<>(techMatch.getMissingSkills()))
                .strengths(feedback.getStrengths())
                .weaknesses(feedback.getWeaknesses())
                .suggestions(feedback.getRecommendations())
                .bulletPointRewrites(bulletPointRewrites)
                .suggestedQuestions(suggestedQuestions)
                .build();
    }

    private AtsEvaluationResultDto evaluateWithLlm(String extractedText, String position, String level, String techStack, String jobDescription) {
        String systemPrompt = """
            [SYSTEM INSTRUCTION: AI ATS RESUME EVALUATION ENGINE - devReady]
            BẠN LÀ CHUYÊN GIA PHÂN TÍCH ATS & TUYỂN DỤNG KỸ THUẬT CỦA NỀN TẢNG devReady.
            NHIỆM VỤ CỦA BẠN LÀ ĐỐI SOÁT VĂN BẢN CV CỦA ỨNG VIÊN VỚI VỊ TRÍ ỨNG TUYỂN VÀ XUẤT ĐÁNH GIÁ CHUẨN XÁC THEO MA TRẬN 4 TIÊU CHÍ ATS.
            
            TIÊU CHÍ CHẤM ĐIỂM (0 - 100 ĐIỂM):
            1. Format & Parsing Compatibility (20%): Bố cục phân mục chuẩn (Summary, Skills, Experience, Education, Projects).
            2. Hard Skills & Keyword Match (35%): Mật độ và độ phủ từ khóa công nghệ bắt buộc của vị trí mục tiêu.
            3. Experience & Project Relevance (30%): Độ sâu và tính thực chiến của dự án thực tế so với cấp bậc ứng tuyển.
            4. Action Verbs & Metrics Impact (15%): Tỷ lệ câu có động từ hành động mạnh + Số liệu định lượng theo Google XYZ Formula.
            
            QUY TẮC ĐÁNH GIÁ:
            - Tính overallScore = formatScore * 0.20 + skillsScore * 0.35 + experienceScore * 0.30 + impactScore * 0.15.
            - Phân loại matchLevel: 'HIGH' (>= 80), 'MEDIUM' (60-79), 'LOW' (< 60).
            - Liệt kê chính xác matchedSkills (đã có trong CV) và missingSkills (cần thiết cho vị trí nhưng chưa có).
            - Nêu 3 điểm mạnh nổi bật, 2 điểm yếu cụ thể, 2-3 gợi ý hành động thiết thực.
            - Trích xuất 1-2 câu mô tả dự án từ CV và viết lại theo công thức Google XYZ Formula: 'Accomplished [X] as measured by [Y], by doing [Z]'.
            - Đưa ra 3-4 câu hỏi phỏng vấn kỹ thuật thực chiến bám sát vào dự án trong CV.
            
            BẮT BUỘC TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON HỢP LỆ VỚI CÁC TRƯỜNG:
            {
              "overallScore": number,
              "formatScore": number,
              "skillsScore": number,
              "experienceScore": number,
              "impactScore": number,
              "matchLevel": "HIGH" | "MEDIUM" | "LOW",
              "matchedSkills": ["skill1", "skill2"],
              "missingSkills": ["skill3", "skill4"],
              "strengths": ["Điểm mạnh 1", "Điểm mạnh 2", "Điểm mạnh 3"],
              "weaknesses": ["Điểm yếu 1", "Điểm yếu 2"],
              "suggestions": ["Gợi ý 1", "Gợi ý 2"],
              "bulletPointRewrites": ["Câu viết lại theo chuẩn Google XYZ"],
              "suggestedQuestions": ["Câu hỏi phỏng vấn 1", "Câu hỏi phỏng vấn 2"]
            }
            """;

        String userPrompt = """
            THÔNG TIN ỨNG TUYỂN:
            - Vị trí mục tiêu: %s
            - Cấp bậc: %s
            - Yêu cầu công nghệ: %s
            - Mô tả công việc (JD): %s
            
            NỘI DUNG VĂN BẢN CV TRÍCH XUẤT TỪ FILE:
            \"\"\"
            %s
            \"\"\"
            """.formatted(
                position,
                level,
                techStack != null ? techStack : position,
                jobDescription != null ? jobDescription : "Theo tiêu chuẩn công nghiệp",
                extractedText.length() > 6500 ? extractedText.substring(0, 6500) + "..." : extractedText
        );

        return aiService.generateStructured(systemPrompt, userPrompt, AtsEvaluationResultDto.class);
    }

    private List<String> generateGoogleXyzRewrites(List<String> skills, String position) {
        String mainSkill = skills.isEmpty() ? "công nghệ cốt lõi" : skills.get(0);
        String secondSkill = skills.size() > 1 ? skills.get(1) : "RESTful API";

        return List.of(
                "• Thay vì viết: 'Xây dựng giao diện và xử lý API cho hệ thống', hãy viết: 'Phát triển 15+ màn hình giao diện bằng " + mainSkill + " kết nối " + secondSkill + ", tối ưu thời gian tải trang giảm 35% và phục vụ 5,000+ người dùng hoạt động hàng ngày (Google XYZ Formula).'",
                "• Thay vì viết: 'Tham gia thiết kế database và viết unit test', hãy viết: 'Thiết kế kiến trúc cơ sở dữ liệu quan hệ và thiết lập 80+ kịch bản kiểm thử tự động, nâng độ bao phủ code (Test Coverage) đạt 85% và giảm 40% lỗi phát sinh trong giai đoạn nghiệm thu.'"
        );
    }
}
