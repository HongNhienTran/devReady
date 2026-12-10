package com.devready.ai.cv;

import com.devready.ai.cv.dto.AtsEvaluationResultDto;
import com.devready.ai.service.AiService;
import com.devready.ai.ml.KnnClassifier;
import com.devready.ai.nlp.CosineSimilarity;
import com.devready.ai.nlp.PiiSanitizer;
import com.devready.ai.nlp.TextPreprocessor;
import com.devready.ai.nlp.TfidfVectorizer;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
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

        // 1. Kiểm tra xem ứng viên có nhập JD cụ thể hay không (tối thiểu 10 từ)
        // Tuyệt đối không dùng JD mẫu nhân tạo nếu ứng viên không cung cấp JD
        boolean hasUserJd = (jobDescription != null && !jobDescription.trim().isBlank() && jobDescription.trim().split("\\s+").length >= 10);
        String safeJdText = hasUserJd ? jobDescription.trim() : null;

        // 2. Tiền xử lý văn bản CV qua TextPreprocessor
        List<String> cvTokens = TextPreprocessor.preprocess(safeCvText);

        // 3. Phân loại vị trí phù hợp nhất bằng thuật toán KNN Classifier dựa trên kỹ năng thực tế trong CV
        List<KnnClassifier.ClassificationResult> classificationResults = KnnClassifier.classify(cvTokens);
        String suggestedJob = "Backend Developer";
        if (!classificationResults.isEmpty()) {
            suggestedJob = standardizePosition(classificationResults.get(0).getJobTitle());
        } else if (position != null && !position.isBlank()) {
            suggestedJob = standardizePosition(position);
        }

        // 4. So khớp công nghệ (Tech Stack Matcher)
        List<String> userTechStack = new ArrayList<>();
        if (techStack != null && !techStack.isBlank()) {
            userTechStack.addAll(Arrays.stream(techStack.split("[,;+]"))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList());
        }

        double cosineScore = 0.0;
        TechStackMatcher.MatchResult techMatch;
        if (hasUserJd) {
            // Có JD cụ thể: Tính Cosine Similarity và đối soát kỹ năng trực tiếp với JD
            List<String> jdTokens = TextPreprocessor.preprocess(safeJdText);
            if (!cvTokens.isEmpty() && !jdTokens.isEmpty()) {
                Map<String, double[]> vectors = TfidfVectorizer.vectorize(cvTokens, jdTokens);
                double[] cvVector = vectors.get("CV");
                double[] jdVector = vectors.get("JD");
                cosineScore = CosineSimilarity.calculate(cvVector, jdVector);
            }
            techMatch = TechStackMatcher.match(cvTokens, safeJdText, userTechStack);
        } else {
            // KHÔNG CÓ JD: Không áp dụng JD mẫu. Trích xuất toàn bộ kỹ năng kỹ thuật thực tế có trong CV
            Set<String> actualCvSkills = TechStackMatcher.extractTechnologies(safeCvText);
            techMatch = new TechStackMatcher.MatchResult(actualCvSkills, Collections.emptySet(), 0.0);
            log.info(">>> [AtsEvaluationService] Ứng viên không nhập JD -> Đánh giá chất lượng viết CV tổng thể và gợi ý vị trí phù hợp: {}", suggestedJob);
        }

        // 5. Phân tích cấu trúc CV (CvStructureAnalyzer)
        CvStructureAnalyzer.StructureAnalysisResult structure = CvStructureAnalyzer.analyze(safeCvText);

        // 6. Kích hoạt AI Gateway (Groq Cloud AI hoặc Ollama Local) để lập luận ngữ cảnh chuyên sâu
        if (!aiService.isAvailable()) {
            log.error(">>> [AtsEvaluationService] Dịch vụ AI Gateway hiện không khả dụng.");
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, "Dịch vụ AI Gateway hiện không khả dụng, vui lòng thử lại sau.");
        }

        // Ẩn danh hóa thông tin PII nhạy cảm trước khi gửi sang LLM
        String sanitizedCvText = PiiSanitizer.sanitize(safeCvText);
        AtsEvaluationResultDto llmResult = evaluateWithLlm(sanitizedCvText, position, level, techStack, safeJdText, hasUserJd, suggestedJob);
        
        if (llmResult == null) {
            log.error(">>> [AtsEvaluationService] Không nhận được phản hồi suy luận từ AI LLM (Groq Cloud AI và Ollama Local đều thất bại).");
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, 
                    "Không thể kết nối hoặc nhận phản hồi suy luận từ dịch vụ AI (Groq & Ollama). Vui lòng kiểm tra cấu hình GROQ_API_KEY hoặc Ollama.");
        }

        // Ghép nối các chỉ số phân tích máy học & so khớp công nghệ
        llmResult.setSuggestedJob(suggestedJob);
        llmResult.setHasJd(hasUserJd);

        if (hasUserJd) {
            llmResult.setCosineScore((float) Math.round(cosineScore * 100.0 * 10.0) / 10.0f);
            llmResult.setTechMatchPercentage((float) Math.round(techMatch.getMatchPercentage() * 10.0) / 10.0f);
            if (llmResult.getMatchedSkills() == null || llmResult.getMatchedSkills().isEmpty()) {
                llmResult.setMatchedSkills(new ArrayList<>(techMatch.getMatchedSkills()));
            }
            if (llmResult.getMissingSkills() == null || llmResult.getMissingSkills().isEmpty()) {
                llmResult.setMissingSkills(new ArrayList<>(techMatch.getMissingSkills()));
            }
            // Đảm bảo overallScore tính chuẩn có trọng số kỹ năng theo JD
            float fScore = llmResult.getFormatScore() != null ? llmResult.getFormatScore() : 75.0f;
            float sScore = llmResult.getSkillsScore() != null ? llmResult.getSkillsScore() : 70.0f;
            float eScore = llmResult.getExperienceScore() != null ? llmResult.getExperienceScore() : 70.0f;
            float iScore = llmResult.getImpactScore() != null ? llmResult.getImpactScore() : 65.0f;
            llmResult.setOverallScore((float) Math.round(fScore * 0.20f + sScore * 0.35f + eScore * 0.30f + iScore * 0.15f));
        } else {
            // Không có JD: Không gán cosine/tech match percentage và không áp đặt missing skills từ JD mẫu
            llmResult.setCosineScore(null);
            llmResult.setTechMatchPercentage(null);
            llmResult.setSkillsScore(null);
            llmResult.setMissingSkills(Collections.emptyList());
            if (llmResult.getMatchedSkills() == null || llmResult.getMatchedSkills().isEmpty()) {
                llmResult.setMatchedSkills(new ArrayList<>(techMatch.getMatchedSkills()));
            }
            // Tính overallScore từ 3 trụ cột chất lượng viết CV: Format (25%), Kinh nghiệm/Dự án (45%), Tác động số liệu (30%)
            float fScore = llmResult.getFormatScore() != null ? llmResult.getFormatScore() : 75.0f;
            float eScore = llmResult.getExperienceScore() != null ? llmResult.getExperienceScore() : 70.0f;
            float iScore = llmResult.getImpactScore() != null ? llmResult.getImpactScore() : 65.0f;
            llmResult.setOverallScore((float) Math.round(fScore * 0.25f + eScore * 0.45f + iScore * 0.30f));
        }

        // 5.1 Đảm bảo phân tích Kỹ năng mềm (Soft Skills) luôn đầy đủ và chuẩn xác
        if (llmResult.getMatchedSoftSkills() == null || llmResult.getMatchedSoftSkills().isEmpty()) {
            llmResult.setMatchedSoftSkills(new ArrayList<>(structure.getFoundSoftSkills()));
        }
        if (hasUserJd) {
            if (llmResult.getMissingSoftSkills() == null || llmResult.getMissingSoftSkills().isEmpty()) {
                List<String> defaultSoftRequirements = Arrays.asList(
                        "Làm việc nhóm (Teamwork)",
                        "Giao tiếp (Communication)",
                        "Giải quyết vấn đề (Problem Solving)",
                        "Quản lý thời gian (Time Management)",
                        "Khả năng tự học (Self-learning)"
                );
                List<String> missingSoft = new ArrayList<>();
                List<String> currentMatchedSoft = llmResult.getMatchedSoftSkills() != null ? llmResult.getMatchedSoftSkills() : Collections.emptyList();
                for (String req : defaultSoftRequirements) {
                    String firstWord = req.split("\\s+")[0].toLowerCase();
                    boolean exists = currentMatchedSoft.stream().anyMatch(m -> m.toLowerCase().contains(firstWord));
                    if (!exists) {
                        missingSoft.add(req);
                    }
                }
                llmResult.setMissingSoftSkills(missingSoft);
            }
        } else {
            llmResult.setMissingSoftSkills(Collections.emptyList());
        }

        // CHUẨN HÓA VÀ ĐẢM BẢO TÍNH NHẤT QUÁN TOÁN HỌC TUYỆT ĐỐI CHO ĐIỂM SỐ ATS:
        // Đảm bảo các tiêu chí con đều nằm trên thang 0 - 100 điểm:
        float format = (llmResult.getFormatScore() != null) ? llmResult.getFormatScore() : 80.0f;
        if (format <= 20.0f && format > 0.0f) {
            format = (format / 20.0f) * 100.0f;
        }

        Float skills = llmResult.getSkillsScore();
        if (skills != null) {
            if (skills <= 35.0f && skills > 0.0f) {
                skills = (skills / 35.0f) * 100.0f;
            }
            skills = Math.min(100.0f, Math.max(0.0f, Math.round(skills * 10.0f) / 10.0f));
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
        experience = Math.min(100.0f, Math.max(0.0f, Math.round(experience * 10.0f) / 10.0f));
        impact = Math.min(100.0f, Math.max(0.0f, Math.round(impact * 10.0f) / 10.0f));

        llmResult.setFormatScore(format);
        llmResult.setExperienceScore(experience);
        llmResult.setImpactScore(impact);

        float calculatedOverall;
        if (hasUserJd && skills != null) {
            llmResult.setSkillsScore(skills);
            // Có JD cụ thể: Tính điểm đầy đủ 4 tiêu chí: Format (20%) + Skills (35%) + Experience (30%) + Impact (15%) = 100%
            calculatedOverall = Math.round((format * 0.20f + skills * 0.35f + experience * 0.30f + impact * 0.15f) * 10.0f) / 10.0f;
        } else {
            // KHÔNG có JD cụ thể: KHÔNG tính điểm kỹ năng (skillsScore = null)
            // Chuẩn hóa điểm tổng thể dựa trên 3 tiêu chí: Format (20%), Experience (30%), Impact (15%) -> Tổng 65%
            llmResult.setSkillsScore(null);
            calculatedOverall = Math.round(((format * 0.20f + experience * 0.30f + impact * 0.15f) / 0.65f) * 10.0f) / 10.0f;
            log.info(">>> [AtsEvaluationService] Ứng viên không nhập JD -> Bỏ qua điểm kỹ năng (skillsScore=null). Overall chuẩn hóa: {}", calculatedOverall);
        }

        llmResult.setOverallScore(calculatedOverall);

        if (calculatedOverall >= 85.0f) {
            llmResult.setMatchLevel("HIGH");
        } else if (calculatedOverall >= 70.0f) {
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
                         .replace("Good metric but does not specify the process or tools used.", "Số liệu đo lường tốt nhưng chưa nêu rõ quy trình hoặc công cụ/công nghệ đã sử dụng.")
                         .replace("Good metric but does not specify the process or tools used", "Số liệu đo lường tốt nhưng chưa nêu rõ quy trình hoặc công cụ/công nghệ đã sử dụng.")
                         .replace("Passive phrasing, lacks measurable impact and tools used", "Cách diễn đạt còn thụ động, thiếu số liệu đo lường hiệu quả và công nghệ cụ thể.")
                         .trim();

        // 1. Nếu đã có cấu trúc Before / After hoặc Location hoặc Feedback hoặc định dạng phân cách, giữ nguyên
        if (text.toLowerCase().contains("before:") || text.toLowerCase().contains("location:") || text.toLowerCase().contains("vị trí:")) {
            return text;
        }
        if (text.toLowerCase().contains("trước") && (text.contains("->") || text.contains("→") || text.contains("|"))) {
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
                return "Location: Mục Dự án / Kinh nghiệm thực tế trong CV | Before: '" + before + "' | Feedback: 'Câu mô tả cần bổ sung số liệu đo lường định lượng và làm rõ công nghệ áp dụng.' | After (Google XYZ): '" + after + "'";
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

    public static String standardizePosition(String title) {
        if (title == null || title.isBlank() || title.equalsIgnoreCase("Chưa xác định")) {
            return "Backend Developer";
        }
        String upper = title.trim().toUpperCase().replace("_", " ");

        if (upper.contains("FULLSTACK") || upper.contains("FULL STACK")) {
            return "Fullstack Developer";
        }
        if (upper.contains("FRONTEND") || upper.contains("FRONT END") || upper.contains("UI UX")) {
            return "Frontend Developer";
        }
        if (upper.contains("MOBILE") || upper.contains("ANDROID") || upper.contains("IOS") || upper.contains("FLUTTER")) {
            return "Mobile Developer";
        }
        if (upper.contains("DEVOPS") || upper.contains("CLOUD") || upper.contains("SRE")) {
            return "DevOps Engineer";
        }
        if (upper.contains("DATA") || upper.contains("BIG DATA") || upper.contains("ANALYST")) {
            return "Data Engineer";
        }
        if (upper.contains("AI") || upper.contains("MACHINE LEARNING") || upper.contains("DEEP LEARNING") || upper.contains("NLP")) {
            return "AI Engineer";
        }
        if (upper.contains("QA") || upper.contains("QC") || upper.contains("TEST")) {
            return "QA Automation";
        }
        if (upper.contains("BACKEND") || upper.contains("BACK END") || upper.contains("JAVA") || upper.contains("NODE") || upper.contains("SPRING") || upper.contains("GOLANG") || upper.contains(".NET")) {
            return "Backend Developer";
        }
        return title;
    }

    /**
     * Quy tắc ngôn ngữ đầu ra: kết quả thẩm định luôn bằng tiếng Việt, kể cả khi CV viết bằng tiếng Anh.
     * Nếu thiếu quy tắc này, LLM có xu hướng trả lời theo ngôn ngữ của CV.
     */
    private static final String OUTPUT_LANGUAGE_RULE = """

                QUY TẮC NGÔN NGỮ ĐẦU RA (BẮT BUỘC, ƯU TIÊN CAO NHẤT):
                - TOÀN BỘ nội dung nhận xét PHẢI viết bằng TIẾNG VIỆT có dấu, KỂ CẢ KHI CV được viết bằng tiếng Anh.
                  Áp dụng cho: strengths, weaknesses, suggestions, matchedSoftSkills, missingSoftSkills và phần "Feedback" trong bulletPointRewrites.
                - Giữ nguyên tên công nghệ/thuật ngữ kỹ thuật bằng tiếng Anh (Java, Spring Boot, REST API, CI/CD, Docker...) trong matchedSkills, missingSkills và trong câu nhận xét.
                - Trong bulletPointRewrites: phần "Before" trích NGUYÊN VĂN câu gốc trong CV; phần "After (Google XYZ)" viết cùng ngôn ngữ với CV
                  (CV tiếng Anh thì câu viết lại bằng tiếng Anh để ứng viên dán thẳng vào CV); phần "Location" và "Feedback" viết bằng tiếng Việt.
                - Giữ nguyên các khóa JSON và các giá trị enum matchLevel (HIGH/MEDIUM/LOW), cũng như các nhãn "Location:", "Before:", "Feedback:", "After (Google XYZ):".
                """;

    private AtsEvaluationResultDto evaluateWithLlm(String sanitizedText, String position, String level, String techStack, String jobDescription, boolean hasUserJd, String suggestedJob) {
        boolean isEnglishCv = isEnglishText(sanitizedText);

        if (hasUserJd) {
            // ==================== KỊCH BẢN 1: CÓ JD CỤ THỂ TỪ NGƯỜI DÙNG ====================
            String systemPrompt = """
                [SYSTEM INSTRUCTION: AI ATS RESUME EVALUATION ENGINE - ĐỐI SOÁT THEO BẢN MÔ TẢ CÔNG VIỆC (JD)]
                BẠN LÀ CHUYÊN GIA PHÂN TÍCH ATS & TUYỂN DỤNG KỸ THUẬT CAO CẤP CỦA NỀN TẢNG devReady.
                NHIỆM VỤ CỦA BẠN LÀ ĐỐI SOÁT VĂN BẢN CV VỚI BẢN MÔ TẢ CÔNG VIỆC (JD) THỰC TẾ ĐƯỢC CUNG CẤP, XUẤT ĐÁNH GIÁ ĐỘ PHÙ HỢP CÔNG VIỆC THEO 4 TIÊU CHÍ:

                TIÊU CHÍ CHẤM ĐIỂM (0 - 100 ĐIỂM):
                1. formatScore (20%): Bố cục phân mục chuẩn (Summary, Skills, Experience, Education, Projects), độ tương thích với bot ATS.
                2. skillsScore (35%): Mật độ và độ phủ từ khóa công nghệ BẮT BUỘC theo yêu cầu của bản JD này.
                3. experienceScore (30%): Mức độ đáp ứng kinh nghiệm, quy mô dự án và tính thực chiến so với yêu cầu của JD.
                4. impactScore (15%): Tỷ lệ câu có động từ hành động mạnh + Số liệu định lượng đo lường theo Google XYZ Formula.

                QUY TẮC BẮT BUỘC:
                - Tính overallScore = Math.round(formatScore * 0.20 + skillsScore * 0.35 + experienceScore * 0.30 + impactScore * 0.15).
                - Phân loại matchLevel: 'HIGH' (>= 85), 'MEDIUM' (70-84), 'LOW' (< 70).
                - matchedSkills: Danh sách kỹ năng mà JD yêu cầu và ứng viên THỰC TẾ ĐÃ CÓ trong CV.
                - missingSkills: Danh sách kỹ năng quan trọng mà JD yêu cầu nhưng CV CÒN THIẾU.
                - matchedSoftSkills & missingSoftSkills: Đối soát kỹ năng mềm có trong CV và kỹ năng mềm còn thiếu so với JD.
                - strengths: 3-5 điểm mạnh giúp ứng viên đáp ứng tốt công việc trong JD.
                - weaknesses: 3-5 điểm thiếu sót hoặc rủi ro khi ứng tuyển vào công việc trong JD.
                - suggestions: 3-4 lời khuyên hành động thực tế để ứng viên trúng tuyển vị trí này.
                - bulletPointRewrites: Trích xuất 3-5 câu từ Dự án & Kinh nghiệm và viết lại theo chuẩn Google XYZ ("Location: ... | Before: '...' | Feedback: '...' | After (Google XYZ): '...'").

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
                  "matchedSoftSkills": ["Làm việc nhóm", "Giao tiếp"],
                  "missingSoftSkills": ["Quản lý thời gian"],
                  "strengths": ["Điểm mạnh 1...", "Điểm mạnh 2...", "Điểm mạnh 3..."],
                  "weaknesses": ["Điểm yếu 1...", "Điểm yếu 2...", "Điểm yếu 3..."],
                  "suggestions": ["Gợi ý 1...", "Gợi ý 2...", "Gợi ý 3..."],
                  "bulletPointRewrites": [
                    "Location: Mục Dự án: ... | Before: '...' | Feedback: '...' | After (Google XYZ): '...'"
                  ]
                }
                """ + OUTPUT_LANGUAGE_RULE;

            String userPrompt = """
                THÔNG TIN ĐỐI SOÁT THEO CÔNG VIỆC (CÓ JD):
                - Vị trí mục tiêu: %s
                - Cấp bậc: %s
                - Yêu cầu công nghệ: %s
                - BẢN MÔ TẢ CÔNG VIỆC THỰC TẾ (JD):
                \"\"\"
                %s
                \"\"\"
                - Ngôn ngữ nhận diện của CV: %s
                
                NỘI DUNG VĂN BẢN CV (ĐÃ ĐƯỢC ẨN DANH HÓA THÔNG TIN CÁ NHÂN):
                \"\"\"
                %s
                \"\"\"
                """.formatted(
                    position,
                    level,
                    techStack != null ? techStack : position,
                    jobDescription,
                    isEnglishCv ? "TIẾNG ANH (ENGLISH)" : "TIẾNG VIỆT (VIETNAMESE)",
                    sanitizedText.length() > 6500 ? sanitizedText.substring(0, 6500) + "..." : sanitizedText
            );

            return aiService.generateStructured(systemPrompt, userPrompt, AtsEvaluationResultDto.class);
        } else {
            // ==================== KỊCH BẢN 2: KHÔNG CÓ JD (ĐÁNH GIÁ CHẤT LƯỢNG VIẾT CV TỔNG QUÁT) ====================
            String systemPrompt = """
                [SYSTEM INSTRUCTION: AI ATS RESUME EVALUATION ENGINE - ĐÁNH GIÁ CHẤT LƯỢNG VIẾT CV & GỢI Ý VỊ TRÍ PHÙ HỢP]
                BẠN LÀ CHUYÊN GIA TƯ VẤN NGHỀ NGHIỆP & TUYỂN DỤNG KỸ THUẬT CAO CẤP CỦA NỀN TẢNG devReady.
                ỨNG VIÊN KHÔNG CUNG CẤP BẢN MÔ TẢ CÔNG VIỆC (JD). TUYỆT ĐỐI KHÔNG SO SÁNH VỚI BẤT KỲ JD GIẢ ĐỊNH NÀO.
                NHIỆM VỤ CỦA BẠN LÀ:
                1. ĐÁNH GIÁ XEM CV NÀY ĐÃ VIẾT "OK" CHƯA: Phân tích khách quan chất lượng trình bày, bố cục, hành văn và chiều sâu dự án/kinh nghiệm.
                2. GỢI Ý VỊ TRÍ PHÙ HỢP NHẤT: Dựa trên toàn bộ các kỹ năng công nghệ và dự án thực tế trong CV, nhận xét xem ứng viên phù hợp với công việc/vị trí nào.

                TIÊU CHÍ CHẤM ĐIỂM CHẤT LƯỢNG VIẾT CV (0 - 100 ĐIỂM):
                1. formatScore (25%): Bố cục phân mục chuẩn (Summary, Skills, Experience, Education, Projects), độ tương thích với bot ATS, tính thẩm mỹ và dễ đọc.
                2. experienceScore (45%): Cách trình bày dự án & kinh nghiệm làm việc (rõ ràng vai trò, quy trình, công nghệ áp dụng, tính logic và chiều sâu kỹ thuật).
                3. impactScore (30%): Tỷ lệ câu có động từ hành động mạnh + Số liệu định lượng đo lường kết quả theo Google XYZ Formula.

                QUY TẮC BẮT BUỘC:
                - TUYỆT ĐỐI KHÔNG chấm điểm kỹ năng theo JD: BẮT BUỘC ĐẶT "skillsScore": null.
                - TUYỆT ĐỐI KHÔNG bắt lỗi thiếu kỹ năng từ JD mẫu: BẮT BUỘC ĐẶT "missingSkills": [].
                - matchedSkills: Liệt kê các kỹ năng công nghệ chính mà ứng viên THỰC TẾ ĐANG CÓ trong CV.
                - Tính overallScore = Math.round(formatScore * 0.25 + experienceScore * 0.45 + impactScore * 0.30).
                - Phân loại matchLevel: 'HIGH' (>= 85: CV viết rất ấn tượng, chuẩn mực), 'MEDIUM' (70-84: CV viết khá tốt nhưng cần trau chuốt thêm), 'LOW' (< 70: CV viết còn sơ sài, thiếu số liệu).
                - strengths: 3-5 điểm mạnh nổi bật trong cách viết, cấu trúc và nội dung hồ sơ.
                - weaknesses: 3-5 điểm còn hạn chế trong cách trình bày, hành văn thụ động hoặc thiếu minh chứng số liệu.
                - suggestions: 3-4 lời khuyên thiết thực để viết CV chuyên nghiệp, thuyết phục hơn.
                - bulletPointRewrites: Trích xuất 3-5 câu sơ sài trong CV và viết lại hoàn chỉnh theo chuẩn Google XYZ ("Location: ... | Before: '...' | Feedback: '...' | After (Google XYZ): '...'").

                BẮT BUỘC TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON HỢP LỆ:
                {
                  "overallScore": number,
                  "formatScore": number,
                  "skillsScore": null,
                  "experienceScore": number,
                  "impactScore": number,
                  "matchLevel": "HIGH" | "MEDIUM" | "LOW",
                  "matchedSkills": ["skill1", "skill2"],
                  "missingSkills": [],
                  "matchedSoftSkills": ["Làm việc nhóm", "Giao tiếp"],
                  "missingSoftSkills": ["Quản lý thời gian"],
                  "strengths": ["Cách trình bày điểm mạnh 1...", "Điểm mạnh 2...", "Điểm mạnh 3..."],
                  "weaknesses": ["Điểm cần sửa 1...", "Điểm cần sửa 2...", "Điểm cần sửa 3..."],
                  "suggestions": ["Gợi ý 1...", "Gợi ý 2...", "Gợi ý 3..."],
                  "bulletPointRewrites": [
                    "Location: Mục Dự án: ... | Before: '...' | Feedback: '...' | After (Google XYZ): '...'"
                  ]
                }
                """ + OUTPUT_LANGUAGE_RULE;

            String userPrompt = """
                THÔNG TIN ĐÁNH GIÁ (KHÔNG CÓ JD - ĐÁNH GIÁ CHẤT LƯỢNG VIẾT CV TỔNG QUAN):
                - Vị trí định hướng ứng viên chọn: %s
                - Cấp bậc: %s
                - Vị trí mà hệ thống máy học phân loại phù hợp nhất với kỹ năng trong CV: %s
                - Ngôn ngữ nhận diện của CV: %s
                
                NỘI DUNG VĂN BẢN CV (ĐÃ ĐƯỢC ẨN DANH HÓA THÔNG TIN CÁ NHÂN):
                \"\"\"
                %s
                \"\"\"

                HÃY NHẬN XÉT:
                1. CV này viết đã "OK" chưa (bố cục, cách hành văn, độ tin cậy của dự án)?
                2. Dựa vào các kỹ năng thực tế trong CV, ứng viên phù hợp với công việc nào nhất?
                """;

            return aiService.generateStructured(systemPrompt, userPrompt.formatted(
                    position,
                    level,
                    suggestedJob,
                    isEnglishCv ? "TIẾNG ANH (ENGLISH)" : "TIẾNG VIỆT (VIETNAMESE)",
                    sanitizedText.length() > 6500 ? sanitizedText.substring(0, 6500) + "..." : sanitizedText
            ), AtsEvaluationResultDto.class);
        }
    }
}

