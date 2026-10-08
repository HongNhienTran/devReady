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
        // Kiểm tra xem ứng viên có nhập JD cụ thể hay không (tối thiểu 10 từ)
        boolean hasUserJd = (jobDescription != null && !jobDescription.trim().isBlank() && jobDescription.trim().split("\\s+").length >= 10);
        String safeJdText;
        if (!hasUserJd) {
            safeJdText = BenchmarkJdBank.getBenchmarkJd(position, level, techStack);
            log.info(">>> [AtsEvaluationService] Ứng viên KHÔNG nhập JD chi tiết -> Không chấm điểm kỹ năng theo JD mẫu (skillsScore = null)");
        } else {
            safeJdText = jobDescription.trim();
        }

        // 2. Tiền xử lý văn bản CV và JD qua TextPreprocessor
        List<String> cvTokens = TextPreprocessor.preprocess(safeCvText);
        List<String> jdTokens = TextPreprocessor.preprocess(safeJdText);

        // 3. Tính toán độ tương đồng Cosine Similarity giữa CV và JD (dựa trên không gian vector TF-IDF)
        double cosineScore = 0.0;
        if (!cvTokens.isEmpty() && !jdTokens.isEmpty() && hasUserJd) {
            Map<String, double[]> vectors = TfidfVectorizer.vectorize(cvTokens, jdTokens);
            double[] cvVector = vectors.get("CV");
            double[] jdVector = vectors.get("JD");
            cosineScore = CosineSimilarity.calculate(cvVector, jdVector);
        }

        // 3. Phân loại vị trí phù hợp nhất bằng thuật toán KNN Classifier (chuẩn hóa theo Position của hệ thống)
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
        AtsEvaluationResultDto llmResult = evaluateWithLlm(sanitizedCvText, position, level, techStack, safeJdText, hasUserJd);
        
        if (llmResult == null) {
            log.error(">>> [AtsEvaluationService] Không nhận được phản hồi suy luận từ AI LLM (Cả Gemini Cloud và Ollama Local đều thất bại).");
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, 
                    "Không thể kết nối hoặc nhận phản hồi suy luận từ dịch vụ AI (Gemini & Ollama Local). Vui lòng kiểm tra Docker Ollama và cấu hình AI Gateway.");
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
        } else {
            // Không có JD: Không gán cosine/tech match percentage và không áp đặt missing skills từ JD mẫu
            llmResult.setCosineScore(null);
            llmResult.setTechMatchPercentage(null);
            if (llmResult.getMatchedSkills() == null || llmResult.getMatchedSkills().isEmpty()) {
                llmResult.setMatchedSkills(new ArrayList<>(techMatch.getMatchedSkills()));
            }
            llmResult.setMissingSkills(Collections.emptyList());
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

    private AtsEvaluationResultDto evaluateWithLlm(String sanitizedText, String position, String level, String techStack, String jobDescription, boolean hasUserJd) {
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
            - [BẮT BUỘC ĐỐI SOÁT KỸ NĂNG MỀM / SOFT SKILLS]:
              * matchedSoftSkills: Liệt kê các kỹ năng mềm mà ứng viên THỰC TẾ ĐÃ THỂ HIỆN trong CV (ví dụ: "Làm việc nhóm (Teamwork)", "Giao tiếp (Communication)", "Giải quyết vấn đề (Problem Solving)", "Khả năng tự học (Self-learning)", "Quản lý thời gian (Time Management)",...).
              * missingSoftSkills: Liệt kê các kỹ năng mềm quan trọng theo cấp bậc và vị trí mà ứng viên nên bổ sung để tăng tính thuyết phục (ví dụ: "Thuyết trình kỹ thuật", "Tư duy phản biện", "Thích ứng nhanh",...).
            - [BẮT BUỘC] strengths: Cung cấp từ 3 - 5 ĐIỂM MẠNH NỔI BẬT. Mỗi điểm mạnh phải giải thích chi tiết, trích dẫn bằng chứng cụ thể từ dự án hoặc kỹ năng có trong CV.
            - [BẮT BUỘC] weaknesses: Cung cấp từ 3 - 5 ĐIỂM YẾU / LỖ HỔNG CẦN KHẮC PHỤC (KHÔNG ĐƯỢC ĐỂ TRỐNG HOẶC QUÁ ÍT). Phân tích rõ các công nghệ còn thiếu so với chuẩn ngành, thiếu sót về số liệu định lượng đo lường, cấu trúc dự án hoặc độ sâu kinh nghiệm.
            - [BẮT BUỘC] suggestions: Cung cấp từ 3 - 4 GỢI Ý HÀNH ĐỘNG THỰC TẾ.
            - [BẮT BUỘC VỀ TỐI ƯU GOOGLE XYZ CHO CẢ DỰ ÁN (PROJECTS) VÀ KINH NGHIỆM (WORK EXPERIENCE)]:
              * Đọc kỹ toàn bộ các Dự án (Projects) và Kinh nghiệm làm việc (Work Experience / Employment) trong CV.
              * BẮT BUỘC trích xuất từ 3 ĐẾN 5 CÂU CẦN TỐI ƯU (tối thiểu 2 câu từ Dự án và 1-2 câu từ Kinh nghiệm làm việc).
              * YÊU CẦU BẮT BUỘC CHO MỖI CÂU:
                1. CHỈ RÕ VỊ TRÍ (Location): Ghi rõ câu đó nằm ở đâu trong CV để người dùng nhận ra ngay (ví dụ: "Mục Dự án: Hệ thống Chat Real-time (Projects) - Dòng 2" hoặc "Mục Kinh nghiệm: Công ty ABC - Vị trí Frontend Developer").
                2. TRÍCH NGUYÊN VĂN CÂU CŨ (Before): Trích đúng câu gạch đầu dòng còn sơ sài trong CV.
                3. NHẬN XÉT NGẮN GỌN (Feedback): BẮT BUỘC 100% VIẾT BẰNG TIẾNG VIỆT trong 1 câu tại sao câu này chưa tốt (ví dụ: 'Số liệu đo lường tốt nhưng chưa nêu rõ quy trình hoặc công cụ/công nghệ đã sử dụng', 'Câu mô tả đầu việc thụ động, thiếu số liệu định lượng Y đo lường kết quả, chưa làm rõ công nghệ áp dụng Z'). TUYỆT ĐỐI KHÔNG VIẾT FEEDBACK BẰNG TIẾNG ANH như 'Good metric but does not specify the process or tools used'.
                4. ĐỀ XUẤT VIẾT LẠI HOÀN CHỈNH (After): Viết lại câu hoàn chỉnh theo chuẩn Google XYZ giàu số liệu và công nghệ ("Accomplished [X] as measured by [Y], by doing [Z]").
              * ĐỊNH DẠNG MỖI PHẦN TỬ TRONG bulletPointRewrites:
                "Location: [Vị trí cụ thể trong CV] | Before: '[Trích nguyên văn câu trong CV]' | Feedback: '[Ghi chú ngắn gọn điểm cần sửa bằng TIẾNG VIỆT]' | After (Google XYZ): '[Câu viết lại hoàn chỉnh]'"
              * LƯU Ý ĐẶC BIỆT VỀ NGÔN NGỮ:
                - TUYỆT ĐỐI KHÔNG chép lại chuỗi chữ nghĩa chung chung "Accomplished X as measured by Y" hay các từ "Chuẩn 1", "Chuẩn 2".
                - BẮT BUỘC 100% TẤT CẢ các nhận xét, đánh giá, điểm mạnh, điểm yếu, gợi ý và trường Feedback TRONG bulletPointRewrites PHẢI ĐƯỢC VIẾT HOÀN TOÀN BẰNG TIẾNG VIỆT (kể cả khi CV của ứng viên viết bằng Tiếng Anh).
                - Riêng câu Before và After trong bulletPointRewrites: Nếu CV là Tiếng Anh -> Before và After viết bằng TIẾNG ANH (để ứng viên tiện copy vào CV tiếng Anh). Nếu CV là Tiếng Việt -> Before và After viết bằng TIẾNG VIỆT. Nhưng trường Feedback LUÔN LUÔN là TIẾNG VIỆT!
            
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
              "missingSoftSkills": ["Giải quyết vấn đề", "Quản lý thời gian"],
              "strengths": ["Điểm mạnh 1 chi tiết...", "Điểm mạnh 2 chi tiết...", "Điểm mạnh 3 chi tiết..."],
              "weaknesses": ["Điểm yếu 1 chi tiết...", "Điểm yếu 2 chi tiết...", "Điểm yếu 3 chi tiết..."],
              "suggestions": ["Gợi ý 1...", "Gợi ý 2...", "Gợi ý 3..."],
              "bulletPointRewrites": [
                "Location: Mục Dự án: Website Thương mại điện tử (Dòng 2) | Before: 'Xây dựng website bán hàng bằng React và Node.js' | Feedback: 'Câu chỉ liệt kê nhiệm vụ cơ bản, thiếu động từ mạnh và chưa có số liệu đo lường lượng truy cập.' | After (Google XYZ): 'Phát triển nền tảng thương mại điện tử phục vụ 5,000+ người dùng hoạt động hàng tháng với thời gian phản hồi trang dưới 300ms bằng cách áp dụng Next.js, Redux Toolkit và tối ưu CDN.'",
                "Location: Mục Kinh nghiệm: Công ty ABC - Frontend Developer | Before: 'Responsible for optimizing website performance and fixing UI bugs' | Feedback: 'Câu dùng từ thụ động Responsible for, thiếu số liệu định lượng mức độ cải thiện và thiếu công nghệ tối ưu cụ thể.' | After (Google XYZ): 'Accelerated web page load speed by 45% and reduced frontend defects by 60% by implementing lazy loading, code-splitting, and memoization in React.js.'"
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

        if (!hasUserJd) {
            userPrompt += """
                
                LƯU Ý ĐẶC BIỆT KHI ĐÁNH GIÁ (ỨNG VIÊN KHÔNG ĐIỀN BẢN MÔ TẢ CÔNG VIỆC JD CỤ THỂ):
                - Ứng viên KHÔNG cung cấp JD cụ thể của doanh nghiệp (chỉ chọn vị trí và cấp bậc ứng tuyển).
                - Vì kỹ năng trong JD mẫu chỉ mang tính chung chung không đại diện cho mọi công ty, TUYỆT ĐỐI KHÔNG chấm điểm kỹ năng: ĐẶT "skillsScore": null TRONG JSON KẾT QUẢ.
                - KHÔNG phán xét hay liệt kê missingSkills từ JD mẫu: ĐẶT "missingSkills": [].
                - Chỉ chấm điểm 3 tiêu chí khách quan: formatScore (0 - 100), experienceScore (0 - 100) và impactScore (0 - 100).
                """;
        }

        return aiService.generateStructured(systemPrompt, userPrompt, AtsEvaluationResultDto.class);
    }
}

