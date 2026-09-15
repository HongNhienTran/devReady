package com.devready.resume.service;

import com.devready.ai.service.AiService;
import com.devready.ai.cv.BenchmarkJdBank;
import com.devready.ai.cv.CvStructureAnalyzer;
import com.devready.ai.cv.CvValidityValidator;
import com.devready.ai.cv.ExpertFeedbackEngine;
import com.devready.ai.cv.QuestionBank;
import com.devready.ai.cv.TechStackMatcher;
import com.devready.ai.ml.KnnClassifier;
import com.devready.ai.nlp.CosineSimilarity;
import com.devready.ai.nlp.PiiSanitizer;
import com.devready.ai.nlp.TextPreprocessor;
import com.devready.ai.nlp.TfidfVectorizer;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.resume.dto.response.AtsEvaluationResultDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Dịch vụ chấm điểm và phân tích CV chuẩn ATS kết hợp Hybrid AI (NLP + KNN + TF-IDF + Local LLM / Gemini / Expert System)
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

        // 0. Cổng kiểm định tính hợp lệ của CV (CV Validity Gatekeeper)
        CvValidityValidator.ValidationResult validityResult = CvValidityValidator.validate(safeCvText);
        if (!validityResult.isValid()) {
            log.warn(">>> [AtsEvaluationService] Tệp không đủ tiêu chuẩn là một bản CV: {}", validityResult.getMessage());
            throw new BusinessException(ErrorCode.INVALID_RESUME_CONTENT, validityResult.getMessage());
        }

        // 1. Cơ chế Bổ Sung Ngữ Cảnh JD Chuẩn Hóa (Benchmark JD Context Bank)
        // Nếu ứng viên không cung cấp JD hoặc JD quá ngắn (< 15 từ), tự động nạp JD chuẩn theo ngành
        String safeJdText;
        if (jobDescription == null || jobDescription.trim().split("\\s+").length < 15) {
            safeJdText = BenchmarkJdBank.getBenchmarkJd(position, level, techStack);
            log.info(">>> [AtsEvaluationService] Ứng viên không nhập JD chi tiết -> Tự động nạp Benchmark JD Context Bank (Độ dài: {} từ)",
                    safeJdText.split("\\s+").length);
        } else {
            safeJdText = jobDescription.trim();
        }

        // 2. Tiền xử lý văn bản CV và JD qua TextPreprocessor
        List<String> cvTokens = TextPreprocessor.preprocess(safeCvText);
        List<String> jdTokens = TextPreprocessor.preprocess(safeJdText);

        // 3. Tính toán độ tương đồng Cosine Similarity giữa CV và JD (dựa trên không gian vector TF-IDF)
        double cosineScore = 0.0;
        if (!cvTokens.isEmpty() && !jdTokens.isEmpty()) {
            Map<String, double[]> vectors = TfidfVectorizer.vectorize(cvTokens, jdTokens);
            double[] cvVector = vectors.get("CV");
            double[] jdVector = vectors.get("JD");
            cosineScore = CosineSimilarity.calculate(cvVector, jdVector);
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
        TechStackMatcher.MatchResult techMatch = TechStackMatcher.match(cvTokens, safeJdText, userTechStack);

        // 5. Phân tích cấu trúc CV (CvStructureAnalyzer)
        CvStructureAnalyzer.StructureAnalysisResult structure = CvStructureAnalyzer.analyze(safeCvText);

        // 6. Lấy ngân hàng câu hỏi phỏng vấn theo các công nghệ đã khớp
        List<String> suggestedQuestions = QuestionBank.getQuestions(techMatch.getMatchedSkills());

        // 7. Thử kích hoạt LLM Reasoning nếu AI Gateway khả dụng (Gemini Cloud hoặc Ollama Local)
        if (aiService.isAvailable()) {
            // Ẩn danh hóa thông tin PII nhạy cảm trước khi gửi sang LLM
            String sanitizedCvText = PiiSanitizer.sanitize(safeCvText);
            AtsEvaluationResultDto llmResult = evaluateWithLlm(sanitizedCvText, position, level, techStack, safeJdText);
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
        log.info(">>> [AtsEvaluationService] Sử dụng Hệ chuyên gia cục bộ (ExpertFeedbackEngine) với bộ gợi ý động.");
        ExpertFeedbackEngine.FeedbackResult feedback = ExpertFeedbackEngine.generateFeedback(
                cosineScore, techMatch, structure, suggestedJob, position, level
        );

        float formatScore = Math.min(100f, Math.max(40f, 100f - (structure.getMissingSections().size() * 18f)));
        float skillsScore = (float) Math.round(techMatch.getMatchPercentage() * 10.0) / 10.0f;
        float experienceScore = (float) Math.min(100.0, Math.max(50.0, cosineScore * 100.0 + (structure.isHasProjects() ? 20.0 : 0.0)));
        float impactScore = (float) Math.min(100.0, Math.max(40.0, 50.0 + (structure.getFoundSoftSkills().size() * 10.0)));
        float overallScore = (float) feedback.getFinalScore();
        String matchLevel = overallScore >= 80f ? "HIGH" : overallScore >= 60f ? "MEDIUM" : "LOW";

        List<String> bulletPointRewrites = ExpertFeedbackEngine.generateDynamicGoogleXyz(
                new ArrayList<>(techMatch.getMatchedSkills()),
                position,
                level,
                structure.isHasProjects()
        );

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

    private AtsEvaluationResultDto evaluateWithLlm(String sanitizedText, String position, String level, String techStack, String jobDescription) {
        String systemPrompt = """
            [SYSTEM INSTRUCTION: AI ATS RESUME EVALUATION ENGINE - devReady]
            BẠN LÀ CHUYÊN GIA PHÂN TÍCH ATS & TUYỂN DỤNG KỸ THUẬT CAO CẤP CỦA NỀN TẢNG devReady.
            NHIỆM VỤ CỦA BẠN LÀ ĐỐI SOÁT TOÀN DIỆN VĂN BẢN CV VỚI VỊ TRÍ & CẤP BẬC ỨNG TUYỂN, XUẤT ĐÁNH GIÁ CHUYÊN SÂU THEO MA TRẬN 4 TIÊU CHÍ ATS.
            
            TIÊU CHÍ CHẤM ĐIỂM (0 - 100 ĐIỂM):
            1. Format & Parsing Compatibility (20%): Bố cục phân mục chuẩn (Summary, Skills, Experience, Education, Projects), độ tương thích với bot ATS.
            2. Hard Skills & Keyword Match (35%): Mật độ và độ phủ từ khóa công nghệ bắt buộc của vị trí mục tiêu.
            3. Experience & Project Relevance (30%): Độ sâu kỹ thuật, tính thực chiến và quy mô dự án thực tế so với cấp bậc ứng tuyển.
            4. Action Verbs & Metrics Impact (15%): Tỷ lệ câu có động từ hành động mạnh + Số liệu định lượng đo lường theo Google XYZ Formula.

            QUY TẮC PHÂN HÓA ĐỘ KHÓ THEO CẤP BẬC (INTERN VS FRESHER):
            - CẤP BẬC INTERN:
              + Đánh giá cao tiềm năng học hỏi (learnability), nền tảng tư duy lập trình (OOP, cấu trúc dữ liệu, Git cơ bản).
              + Chấp nhận các dự án từ đồ án môn học, bài tập lớn hoặc dự án nghiên cứu nhỏ tại trường.
              + Không bắt buộc có số liệu tối ưu tải cao hay kiến trúc hệ thống phức tạp.
            - CẤP BẬC FRESHER (ĐÁNH GIÁ KHẮT KHE HƠN RÕ RỆT):
              + BẮT BUỘC phải có dự án hoàn chỉnh (End-to-End) với source code/demo thực tế, thể hiện rõ luồng nghiệp vụ.
              + BẮT BUỘC chứng minh được việc làm quen với quy trình chuẩn: RESTful API design, xử lý ngoại lệ, validation, cấu trúc cơ sở dữ liệu, Unit Test hoặc Docker cơ bản.
              + NẾU CV FRESHER KHÔNG CÓ DỰ ÁN THỰC CHIẾN HOẶC CHỈ CÓ BÀI TẬP CƠ BẢN TRÊN LỚP: BẮT BUỘC TRỪ TỪ 12 ĐẾN 20 ĐIỂM ở experienceScore và impactScore. TUYỆT ĐỐI KHÔNG cho overallScore >= 75 nếu thiếu dự án hoàn chỉnh!

            QUY TẮC PHÂN TÍCH CHUYÊN SÂU (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):
            - Tính overallScore = formatScore * 0.20 + skillsScore * 0.35 + experienceScore * 0.30 + impactScore * 0.15.
            - Phân loại matchLevel: 'HIGH' (>= 80), 'MEDIUM' (60-79), 'LOW' (< 60).
            - Liệt kê chính xác matchedSkills (đã có trong CV) và missingSkills (cần thiết cho vị trí nhưng CV còn thiếu).
            - [BẮT BUỘC] strengths: Cung cấp từ 3 - 5 ĐIỂM MẠNH NỔI BẬT. Mỗi điểm mạnh phải giải thích chi tiết (ít nhất 2 câu), trích dẫn bằng chứng cụ thể từ dự án hoặc kỹ năng có trong CV.
            - [BẮT BUỘC] weaknesses: Cung cấp từ 3 - 5 ĐIỂM YẾU / LỖ HỔNG CẦN KHẮC PHỤC (KHÔNG ĐƯỢC ĐỂ TRỐNG HOẶC QUÁ ÍT). Phân tích rõ các công nghệ còn thiếu so với chuẩn ngành, thiếu sót về số liệu định lượng đo lường, cấu trúc dự án hoặc độ sâu kinh nghiệm.
            - [BẮT BUỘC] suggestions: Cung cấp từ 3 - 4 GỢI Ý HÀNH ĐỘNG THỰC TẾ (Lộ trình học bổ sung công nghệ gì, cải thiện cách viết CV như thế nào).
            - [BẮT BUỘC] bulletPointRewrites: Đọc kỹ các dự án trong CV, trích xuất chính xác 2 - 3 câu mô tả công việc/dự án trong CV và VIẾT LẠI HOÀN CHỈNH theo công thức Google XYZ Formula:
              "• Thay vì viết: '[Trích nguyên văn câu chưa tối ưu trong CV]', hãy viết: '[Accomplished X as measured by Y, by doing Z - có số liệu %/thời gian cụ thể bằng công nghệ A, B]'"
            - [BẮT BUỘC] suggestedQuestions: Đưa ra 4 - 5 CÂU HỎI PHỎNG VẤN KỸ THUẬT CHUYÊN SÂU & THỰC CHIẾN bám sát vào đúng các dự án và công nghệ tìm thấy trong CV của ứng viên.
            
            BẮT BUỘC TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON HỢP LỆ (VIẾT TIẾNG VIỆT HOÀN TOÀN, RÕ RÀNG VÀ ĐẦY ĐỦ):
            {
              "overallScore": number,
              "formatScore": number,
              "skillsScore": number,
              "experienceScore": number,
              "impactScore": number,
              "matchLevel": "HIGH" | "MEDIUM" | "LOW",
              "matchedSkills": ["skill1", "skill2"],
              "missingSkills": ["skill3", "skill4"],
              "strengths": ["Điểm mạnh 1 chi tiết...", "Điểm mạnh 2 chi tiết...", "Điểm mạnh 3 chi tiết..."],
              "weaknesses": ["Điểm yếu 1 chi tiết...", "Điểm yếu 2 chi tiết...", "Điểm yếu 3 chi tiết..."],
              "suggestions": ["Gợi ý 1...", "Gợi ý 2...", "Gợi ý 3..."],
              "bulletPointRewrites": ["Câu Google XYZ 1...", "Câu Google XYZ 2..."],
              "suggestedQuestions": ["Câu hỏi 1...", "Câu hỏi 2...", "Câu hỏi 3...", "Câu hỏi 4..."]
            }
            """;

        String userPrompt = """
            THÔNG TIN ỨNG TUYỂN:
            - Vị trí mục tiêu: %s
            - Cấp bậc: %s
            - Yêu cầu công nghệ: %s
            - Mô tả công việc (JD): %s
            
            NỘI DUNG VĂN BẢN CV (ĐÃ ĐƯỢC ẨN DANH HÓA THÔNG TIN CÁ NHÂN):
            \"\"\"
            %s
            \"\"\"
            """.formatted(
                position,
                level,
                techStack != null ? techStack : position,
                jobDescription != null ? jobDescription : "Theo tiêu chuẩn công nghiệp",
                sanitizedText.length() > 6500 ? sanitizedText.substring(0, 6500) + "..." : sanitizedText
        );

        return aiService.generateStructured(systemPrompt, userPrompt, AtsEvaluationResultDto.class);
    }
}

