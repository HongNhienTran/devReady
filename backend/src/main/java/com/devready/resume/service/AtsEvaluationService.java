package com.devready.resume.service;

import com.devready.ai.service.AiService;
import com.devready.ai.cv.BenchmarkJdBank;
import com.devready.ai.cv.CvStructureAnalyzer;
import com.devready.ai.cv.CvValidityValidator;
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
 * Dịch vụ chấm điểm và phân tích CV chuẩn ATS kết hợp Hybrid AI (NLP + KNN + TF-IDF + Local LLM / Gemini)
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
            log.warn(">>> [AtsEvaluationService] Tệp không đủ tiêu chuẩn là một bản CV (isScannedOrImage={}): {}",
                    validityResult.isScannedOrImage(), validityResult.getMessage());
            ErrorCode errorCode = validityResult.isScannedOrImage()
                    ? ErrorCode.RESUME_SCANNED_OR_IMAGE_ONLY
                    : ErrorCode.INVALID_RESUME_CONTENT;
            throw new BusinessException(errorCode, validityResult.getMessage());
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

        // 6. Kích hoạt AI Gateway (Google Gemini Cloud hoặc Ollama Local) để lập luận ngữ cảnh chuyên sâu
        if (!aiService.isAvailable()) {
            log.error(">>> [AtsEvaluationService] Dịch vụ AI Gateway hiện không khả dụng.");
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, "Dịch vụ AI Gateway hiện không khả dụng, vui lòng thử lại sau.");
        }

        // Ẩn danh hóa thông tin PII nhạy cảm trước khi gửi sang LLM
        String sanitizedCvText = PiiSanitizer.sanitize(safeCvText);
        AtsEvaluationResultDto llmResult = evaluateWithLlm(sanitizedCvText, position, level, techStack, safeJdText);
        
        if (llmResult == null) {
            log.error(">>> [AtsEvaluationService] Không nhận được phản hồi suy luận từ AI LLM (Cả Gemini Cloud và Ollama Local đều thất bại).");
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, 
                    "Không thể kết nối hoặc nhận phản hồi suy luận từ dịch vụ AI (Gemini & Ollama Local). Vui lòng kiểm tra Docker Ollama và cấu hình AI Gateway.");
        }

        // Ghép nối các chỉ số phân tích máy học & so khớp công nghệ
        llmResult.setSuggestedJob(suggestedJob);
        llmResult.setCosineScore((float) Math.round(cosineScore * 100.0 * 10.0) / 10.0f);
        llmResult.setTechMatchPercentage((float) Math.round(techMatch.getMatchPercentage() * 10.0) / 10.0f);
        if (llmResult.getMatchedSkills() == null || llmResult.getMatchedSkills().isEmpty()) {
            llmResult.setMatchedSkills(new ArrayList<>(techMatch.getMatchedSkills()));
        }
        if (llmResult.getMissingSkills() == null || llmResult.getMissingSkills().isEmpty()) {
            llmResult.setMissingSkills(new ArrayList<>(techMatch.getMissingSkills()));
        }

        // CHUẨN HÓA VÀ ĐẢM BẢO TÍNH NHẤT QUÁN TOÁN HỌC TUYỆT ĐỐI CHO ĐIỂM SỐ ATS:
        // Đảm bảo tất cả 4 tiêu chí con đều nằm trên thang 0 - 100 điểm:
        float format = (llmResult.getFormatScore() != null) ? llmResult.getFormatScore() : 80.0f;
        if (format <= 20.0f && format > 0.0f) {
            format = (format / 20.0f) * 100.0f;
        }

        float skills = (llmResult.getSkillsScore() != null) ? llmResult.getSkillsScore() : 75.0f;
        if (skills <= 35.0f && skills > 0.0f) {
            skills = (skills / 35.0f) * 100.0f;
        }

        float experience = (llmResult.getExperienceScore() != null) ? llmResult.getExperienceScore() : 70.0f;
        if (experience <= 30.0f && experience > 0.0f) {
            experience = (experience / 30.0f) * 100.0f;
        }

        float impact = (llmResult.getImpactScore() != null) ? llmResult.getImpactScore() : 65.0f;
        if (impact <= 15.0f && impact > 0.0f) {
            impact = (impact / 15.0f) * 100.0f;
        }

        // Làm tròn 1 chữ số thập phân và giới hạn [0, 100]
        format = Math.min(100.0f, Math.max(0.0f, Math.round(format * 10.0f) / 10.0f));
        skills = Math.min(100.0f, Math.max(0.0f, Math.round(skills * 10.0f) / 10.0f));
        experience = Math.min(100.0f, Math.max(0.0f, Math.round(experience * 10.0f) / 10.0f));
        impact = Math.min(100.0f, Math.max(0.0f, Math.round(impact * 10.0f) / 10.0f));

        llmResult.setFormatScore(format);
        llmResult.setSkillsScore(skills);
        llmResult.setExperienceScore(experience);
        llmResult.setImpactScore(impact);

        // Tính overallScore chính xác 100% theo công thức trọng số:
        // Format (20%) + Skills (35%) + Experience (30%) + Impact (15%)
        float calculatedOverall = Math.round((format * 0.20f + skills * 0.35f + experience * 0.30f + impact * 0.15f) * 10.0f) / 10.0f;
        llmResult.setOverallScore(calculatedOverall);

        if (calculatedOverall >= 80.0f) {
            llmResult.setMatchLevel("HIGH");
        } else if (calculatedOverall >= 60.0f) {
            llmResult.setMatchLevel("MEDIUM");
        } else {
            llmResult.setMatchLevel("LOW");
        }

        if (llmResult.getBulletPointRewrites() != null) {
            List<String> cleanedRewrites = llmResult.getBulletPointRewrites().stream()
                    .map(this::normalizeRewriteFormat)
                    .filter(r -> r != null && !r.isBlank())
                    .toList();
            llmResult.setBulletPointRewrites(cleanedRewrites);
        }

        return llmResult;
    }

    private String normalizeRewriteFormat(String raw) {
        if (raw == null || raw.isBlank()) return "";
        String text = raw.replace("Accomplished X as measured by Y, by doing Z - ", "")
                         .replace("Accomplished X as measured by Y, by doing Z : ", "")
                         .replace("Accomplished X as measured by Y, by doing Z- ", "")
                         .replace("Accomplished X as measured by Y, by doing Z", "")
                         .trim();

        // 1. Nếu đã có cấu trúc Before / After hoặc các mẫu hợp lệ, giữ nguyên
        if (text.toLowerCase().contains("before:") && (text.contains("->") || text.contains("→"))) {
            return text;
        }
        if (text.toLowerCase().contains("trước") && (text.contains("->") || text.contains("→"))) {
            return text;
        }
        if (text.toLowerCase().contains("thay vì viết:") || text.toLowerCase().contains("instead of:")) {
            return text;
        }

        // 2. Nếu AI phân cách bằng '->' hoặc '→' nhưng thiếu Before: ... After: ...
        if (text.contains("->") || text.contains("→")) {
            String[] parts = text.split("->|→", 2);
            if (parts.length == 2 && !parts[0].isBlank() && !parts[1].isBlank()) {
                String before = cleanSentence(parts[0]);
                String after = cleanSentence(parts[1]);
                return "Before: '" + before + "' -> After (Google XYZ): '" + after + "'";
            }
        }

        // 3. Nếu AI phân cách bằng '.: ' (ví dụ: 'Sentence1.: Sentence2')
        if (text.contains(".: ")) {
            String[] parts = text.split("\\.: ", 2);
            if (parts.length == 2 && !parts[0].isBlank() && !parts[1].isBlank()) {
                String before = cleanSentence(parts[0]);
                String after = cleanSentence(parts[1]);
                return "Before: '" + before + "' -> After (Google XYZ): '" + after + "'";
            }
        }

        // 4. Nếu AI phân cách bằng ': ' ở giữa 2 câu
        int colonIdx = text.indexOf(": ");
        if (colonIdx > 20 && colonIdx < text.length() - 20) {
            String before = cleanSentence(text.substring(0, colonIdx));
            String after = cleanSentence(text.substring(colonIdx + 2));
            return "Before: '" + before + "' -> After (Google XYZ): '" + after + "'";
        }

        return text;
    }

    private String cleanSentence(String s) {
        if (s == null) return "";
        return s.trim()
                .replaceAll("^[\"'“‘]+|[\"'”’]+$", "")
                .replaceAll("^Before:\\s*", "")
                .replaceAll("^After\\s*(\\([^\\)]*\\))?:\\s*", "")
                .trim();
    }

    private boolean isEnglishText(String text) {
        if (text == null || text.isBlank()) return false;
        long englishChars = text.chars().filter(ch -> ch < 128 && Character.isLetter(ch)).count();
        long totalChars = text.chars().filter(Character::isLetter).count();
        return totalChars > 0 && ((double) englishChars / totalChars) > 0.7;
    }

    private AtsEvaluationResultDto evaluateWithLlm(String sanitizedText, String position, String level, String techStack, String jobDescription) {
        boolean isEnglishCv = isEnglishText(sanitizedText);

        String systemPrompt = """
            [SYSTEM INSTRUCTION: AI ATS RESUME EVALUATION ENGINE - devReady]
            BẠN LÀ CHUYÊN GIA PHÂN TÍCH ATS & TUYỂN DỤNG KỸ THUẬT CAO CẤP CỦA NỀN TẢNG devReady.
            NHIỆM VỤ CỦA BẠN LÀ ĐỐI SOÁT TOÀN DIỆN VĂN BẢN CV VỚI VỊ TRÍ & CẤP BẬC ỨNG TUYỂN, XUẤT ĐÁNH GIÁ CHUYÊN SÂU THEO MA TRẬN 4 TIÊU CHÍ ATS.
            
            TIÊU CHÍ CHẤM ĐIỂM (LƯU Ý: MỖI TIÊU CHÍ BÊN DƯỚI ĐỀU PHẢI CHẤM TRÊN THANG ĐIỂM TỪ 0 ĐẾN 100 ĐIỂM):
            1. formatScore (0 - 100 điểm, tỷ trọng 20%): Bố cục phân mục chuẩn (Summary, Skills, Experience, Education, Projects), độ tương thích với bot ATS.
            2. skillsScore (0 - 100 điểm, tỷ trọng 35%): Mật độ và độ phủ từ khóa công nghệ bắt buộc của vị trí mục tiêu.
            3. experienceScore (0 - 100 điểm, tỷ trọng 30%): Độ sâu kỹ thuật, tính thực chiến và quy mô dự án thực tế so với cấp bậc ứng tuyển.
            4. impactScore (0 - 100 điểm, tỷ trọng 15%): Tỷ lệ câu có động từ hành động mạnh + Số liệu định lượng đo lường theo Google XYZ Formula.

            QUY TẮC PHÂN HÓA ĐỘ KHÓ THEO CẤP BẬC (INTERN VS FRESHER):
            - CẤP BẬC INTERN:
              + Đánh giá cao tiềm năng học hỏi (learnability), nền tảng tư duy lập trình (OOP, cấu trúc dữ liệu, Git cơ bản).
              + Chấp nhận các dự án từ đồ án môn học, bài tập lớn hoặc dự án nghiên cứu nhỏ tại trường.
              + Không bắt buộc có số liệu tối ưu tải cao hay kiến trúc hệ thống phức tạp.
            - CẤP BẬC FRESHER (ĐÁNH GIÁ KHẮT KHE HƠN RÕ RỆT):
              + BẮT BUỘC phải có dự án hoàn chỉnh (End-to-End) với source code/demo thực tế, thể hiện rõ luồng nghiệp vụ.
              + BẮT BUỘC chứng minh được việc làm quen với quy trình chuẩn: RESTful API design, xử lý ngoại lệ, validation, cấu trúc cơ sở dữ liệu, Unit Test hoặc Docker cơ bản.
              + NẾU CV FRESHER KHÔNG CÓ DỰ ÁN THỰC CHIẾN HOẶC CHỈ CÓ BÀI TẬP CƠ BẢN TRÊN LỚP: BẮT BUỘC TRỪ TỪ 12 ĐẾN 20 ĐIỂM ở experienceScore và impactScore. TUYỆT ĐỐI KHÔNG cho overallScore >= 75 nếu thiếu dự án hoàn chỉnh!

            QUY TẮC PHÂN TÍCH CHUYÊN SÂU & ĐỒNG BỘ NGÔN NGỮ (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):
            - BẮT BUỘC chấm cả 4 tiêu chí formatScore, skillsScore, experienceScore, impactScore trên thang 100 điểm (từ 0 đến 100). TUYỆT ĐỐI KHÔNG chấm formatScore theo thang 20 hay impactScore theo thang 15.
            - Tính overallScore = Math.round(formatScore * 0.20 + skillsScore * 0.35 + experienceScore * 0.30 + impactScore * 0.15).
            - Phân loại matchLevel: 'HIGH' (>= 80), 'MEDIUM' (60-79), 'LOW' (< 60).
            - Liệt kê chính xác matchedSkills (đã có trong CV) và missingSkills (cần thiết cho vị trí nhưng CV còn thiếu).
            - [BẮT BUỘC] strengths: Cung cấp từ 3 - 5 ĐIỂM MẠNH NỔI BẬT. Mỗi điểm mạnh phải giải thích chi tiết, trích dẫn bằng chứng cụ thể từ dự án hoặc kỹ năng có trong CV.
            - [BẮT BUỘC] weaknesses: Cung cấp từ 3 - 5 ĐIỂM YẾU / LỖ HỔNG CẦN KHẮC PHỤC (KHÔNG ĐƯỢC ĐỂ TRỐNG HOẶC QUÁ ÍT). Phân tích rõ các công nghệ còn thiếu so với chuẩn ngành, thiếu sót về số liệu định lượng đo lường, cấu trúc dự án hoặc độ sâu kinh nghiệm.
            - [BẮT BUỘC] suggestions: Cung cấp từ 3 - 4 GỢI Ý HÀNH ĐỘNG THỰC TẾ.
            - [BẮT BUỘC VỀ TỐI ƯU GOOGLE XYZ CHO CẢ DỰ ÁN (PROJECTS) VÀ KINH NGHIỆM (WORK EXPERIENCE)]:
              * Đọc kỹ toàn bộ các Dự án (Projects) và Kinh nghiệm làm việc (Work Experience / Employment) trong CV.
              * BẮT BUỘC trích xuất từ 3 ĐẾN 5 CÂU (TUYỆT ĐỐI KHÔNG ĐƯỢC CHỈ TRẢ VỀ 1 HAY 2 CÂU SƠ SÀI):
                + Ít nhất 2 câu từ các Dự Án thực tế (Projects): Tập trung vào cách mô tả chức năng, quy mô, tải hệ thống, công nghệ áp dụng.
                + Ít nhất 2 câu từ Kinh Nghiệm làm việc (Work Experience): Tập trung vào cách mô tả trách nhiệm, giải quyết bài toán kỹ thuật, quy trình.
              * CÔNG THỨC GOOGLE XYZ: "Accomplished [X] as measured by [Y], by doing [Z]"
                + X (Thành tựu): Bắt đầu bằng động từ hành động mạnh (Developed, Architected, Engineered, Optimized, Automated, Built,...).
                + Y (Định lượng đo lường): BẮT BUỘC có con số cụ thể (ví dụ: tăng 35% performance, giảm latency từ 1.2s xuống 200ms, phục vụ 10,000+ users, nâng test coverage lên 85%, giảm 40% lỗi phát sinh, tự động hóa 150+ kịch bản test,...).
                + Z (Phương pháp & Công nghệ): Nêu rõ tech stack, framework hoặc giải pháp kỹ thuật đã áp dụng.
              * ĐỊNH DẠNG MỖI PHẦN TỬ TRONG bulletPointRewrites:
                "Before: '[Trích nguyên văn câu chưa tối ưu trong CV]' -> After (Google XYZ): '[Câu viết lại hoàn chỉnh giàu số liệu định lượng và công nghệ]'"
              * LƯU Ý ĐẶC BIỆT:
                - TUYỆT ĐỐI KHÔNG chép lại chuỗi chữ nghĩa "Accomplished X as measured by Y" hay các từ "Chuẩn 1", "Chuẩn 2".
                - Đồng bộ ngôn ngữ: Nếu CV là Tiếng Anh -> Before và After hoàn toàn bằng TIẾNG ANH. Nếu CV là Tiếng Việt -> Before và After hoàn toàn bằng TIẾNG VIỆT.
            
            BẮT BUỘC TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON HỢP LỆ:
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
              "bulletPointRewrites": [
                "Before: '[Trích câu thực tế từ Dự án còn sơ sài trong CV]' -> After (Google XYZ): '[Viết lại dự án với động từ hành động mạnh, số liệu định lượng cụ thể và công nghệ]'",
                "Before: '[Trích câu thực tế khác từ Dự án trong CV]' -> After (Google XYZ): '[Viết lại dự án thứ 2 với số liệu đo lường và kết quả]'",
                "Before: '[Trích câu thực tế từ Kinh nghiệm làm việc trong CV]' -> After (Google XYZ): '[Viết lại kinh nghiệm với số liệu cụ thể và công nghệ]'",
                "Before: '[Trích câu thực tế khác từ Kinh nghiệm làm việc trong CV]' -> After (Google XYZ): '[Viết lại kinh nghiệm với tác động đo lường được]'"
              ]
            }
            """;

        String userPrompt = """
            THÔNG TIN ỨNG TUYỂN:
            - Vị trí mục tiêu: %s
            - Cấp bậc: %s
            - Yêu cầu công nghệ: %s
            - Mô tả công việc (JD): %s
            - Ngôn ngữ nhận diện của CV: %s
            
            NỘI DUNG VĂN BẢN CV (ĐÃ ĐƯỢC ẨN DANH HÓA THÔNG TIN CÁ NHÂN):
            \"\"\"
            %s
            \"\"\"
            """.formatted(
                position,
                level,
                techStack != null ? techStack : position,
                jobDescription != null ? jobDescription : "Theo tiêu chuẩn công nghiệp",
                isEnglishCv ? "TIẾNG ANH (ENGLISH)" : "TIẾNG VIỆT (VIETNAMESE)",
                sanitizedText.length() > 6500 ? sanitizedText.substring(0, 6500) + "..." : sanitizedText
        );

        return aiService.generateStructured(systemPrompt, userPrompt, AtsEvaluationResultDto.class);
    }
}

