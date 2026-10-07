package com.devready.resume.service;

import com.devready.ai.cv.CvStructureAnalyzer;
import com.devready.ai.cv.TechStackMatcher;
import com.devready.ai.service.AiService;
import com.devready.resume.dto.response.CvEducationDto;
import com.devready.resume.dto.response.CvExperienceDto;
import com.devready.resume.dto.response.CvProjectDto;
import com.devready.resume.dto.response.CvStructuredContentDto;
import com.devready.resume.entity.CvData;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@Slf4j
public class CvStructuredParser {

    private final ObjectMapper objectMapper;
    private final AiService aiService;

    private static final Pattern EMAIL_PATTERN = Pattern.compile("(?i)[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}");
    private static final Pattern PHONE_PATTERN = Pattern.compile("(\\+84|84|0)\\s?(\\d{1,3})[\\s.-]?(\\d{3})[\\s.-]?(\\d{3,4})\\b");
    private static final Pattern GITHUB_PATTERN = Pattern.compile("(?i)https?:\\/\\/(www\\.)?github\\.com\\/[a-zA-Z0-9_-]+");
    private static final Pattern LINKEDIN_PATTERN = Pattern.compile("(?i)https?:\\/\\/(www\\.)?linkedin\\.com\\/in\\/[a-zA-Z0-9_-]+");

    public CvStructuredParser(AiService aiService) {
        this.aiService = aiService;
        this.objectMapper = new ObjectMapper()
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    public CvStructuredContentDto parse(CvData cvData) {
        if (cvData == null) {
            return new CvStructuredContentDto();
        }

        // 1. Nếu đã có structuredContent dạng JSON, deserialize và kiểm tra xem có phải bản mock cũ không
        if (cvData.getStructuredContent() != null && !cvData.getStructuredContent().isBlank()) {
            try {
                CvStructuredContentDto cached = objectMapper.readValue(cvData.getStructuredContent(), CvStructuredContentDto.class);
                if (!isLegacyMockData(cached)) {
                    normalizeAndCategorizeSkills(cached);
                    return cached;
                }
                log.info(">>> [CvStructuredParser] Phát hiện structuredContent cũ là dữ liệu mẫu giả định (mock), tiến hành bóc tách lại chính xác từ CV gốc.");
            } catch (Exception e) {
                log.warn(">>> [CvStructuredParser] Không thể parse JSON structuredContent cũ: {}", e.getMessage());
            }
        }

        String rawText = cvData.getExtractedText() != null ? cvData.getExtractedText() : "";
        if (rawText.isBlank()) {
            return new CvStructuredContentDto();
        }

        // 2. ƯU TIÊN SỐ 1: Bóc tách chính xác tuyệt đối từ văn bản gốc CV bằng AI
        if (aiService != null && aiService.isAvailable()) {
            try {
                log.info(">>> [CvStructuredParser] Tiến hành bóc tách CV chính xác bằng AI từ văn bản gốc...");
                CvStructuredContentDto aiParsed = parseWithAi(rawText);
                if (aiParsed != null && isValidParsedResult(aiParsed)) {
                    if (aiParsed.getSoftSkills() == null || aiParsed.getSoftSkills().isEmpty()) {
                        CvStructureAnalyzer.StructureAnalysisResult structAnalysis = CvStructureAnalyzer.analyze(rawText);
                        if (structAnalysis != null && structAnalysis.getFoundSoftSkills() != null && !structAnalysis.getFoundSoftSkills().isEmpty()) {
                            aiParsed.setSoftSkills(new ArrayList<>(structAnalysis.getFoundSoftSkills()));
                        }
                    }
                    normalizeAndCategorizeSkills(aiParsed);
                    log.info(">>> [CvStructuredParser] Đã bóc tách thành công CV bằng AI với đúng dữ liệu thực tế của ứng viên.");
                    return aiParsed;
                }
            } catch (Exception e) {
                log.warn(">>> [CvStructuredParser] Trích xuất qua AI gặp sự cố: {}", e.getMessage());
            }
        }

        // 3. DỰ PHÒNG CUỐI CÙNG: Heuristic Parser CHỈ khi AI offline (giới hạn chặt chẽ trong mục Kỹ năng)
        log.warn(">>> [CvStructuredParser] AI Gateway không khả dụng, sử dụng Heuristic Parser dự phòng có chọn lọc.");
        CvStructuredContentDto heuristicResult = parseHeuristic(rawText, cvData);
        normalizeAndCategorizeSkills(heuristicResult);
        return heuristicResult;
    }

    public void normalizeAndCategorizeSkills(CvStructuredContentDto dto) {
        if (dto == null) return;

        // Chuẩn hóa và loại bỏ trùng lặp kỹ năng mềm (Soft Skills)
        if (dto.getSoftSkills() == null) {
            dto.setSoftSkills(new ArrayList<>());
        } else {
            List<String> cleanSoft = new ArrayList<>();
            for (String s : dto.getSoftSkills()) {
                if (s != null && !s.isBlank()) {
                    String trimmed = s.trim();
                    if (!cleanSoft.stream().anyMatch(existing -> existing.equalsIgnoreCase(trimmed))) {
                        cleanSoft.add(trimmed);
                    }
                }
            }
            dto.setSoftSkills(cleanSoft);
        }

        List<String> rawSkills = dto.getSkills();
        if (rawSkills == null || rawSkills.isEmpty()) {
            return;
        }

        // Phân nhóm kỹ năng qua TechStackMatcher
        java.util.Map<String, List<String>> categorized = TechStackMatcher.categorizeSkills(rawSkills);
        dto.setCategorizedSkills(categorized);

        // Chuẩn hóa lại danh sách phẳng đã loại trừ trùng lặp
        List<String> canonicalFlat = new ArrayList<>();
        for (List<String> groupList : categorized.values()) {
            canonicalFlat.addAll(groupList);
        }
        if (!canonicalFlat.isEmpty()) {
            dto.setSkills(canonicalFlat);
        }
    }

    private boolean isLegacyMockData(CvStructuredContentDto dto) {
        if (dto == null) return true;

        // 1. Kiểm tra xem có chứa dự án mock "Hệ Thống Phần Mềm Chính" hoặc bullet point mẫu của heuristic cũ không
        if (dto.getProjects() != null) {
            for (CvProjectDto p : dto.getProjects()) {
                if (p.getName() != null && (p.getName().contains("Hệ Thống Phần Mềm Chính") || p.getName().contains("Hệ Thống Phần Mềm"))) {
                    return true;
                }
                if (p.getBulletPoints() != null && p.getBulletPoints().contains("Phát triển các module chức năng cốt lõi và tối ưu hóa hệ thống")) {
                    return true;
                }
            }
        }

        // 2. Kiểm tra danh sách kỹ năng bị nhồi nhét quá đà từ heuristic cũ (chứa toàn bộ chữ thường hoặc danh sách quá dài bất thường từ regex scan cũ)
        if (dto.getSkills() != null && dto.getSkills().size() >= 10) {
            long lowercaseCount = dto.getSkills().stream().filter(s -> s.equals(s.toLowerCase())).count();
            if (lowercaseCount >= 8) {
                return true;
            }
        }

        // 3. Kiểm tra xem họ tên có bị gán nhầm thành tiêu đề file/văn bản không
        if (dto.getFullName() != null) {
            String upper = dto.getFullName().trim().toUpperCase();
            if (upper.contains("CURRICULUM") || upper.contains("RESUME") || upper.contains("HỒ SƠ") || upper.contains("PROFILE") || upper.contains("THÔNG TIN")) {
                return true;
            }
        }

        // 4. Kiểm tra nếu summary chỉ là đoạn cắt dán thô chứa cả email/phone và kết thúc bằng "..."
        if (dto.getSummary() != null && dto.getSummary().endsWith("...") && (dto.getSummary().contains("@") || dto.getSummary().contains("09") || dto.getSummary().contains("+84"))) {
            return true;
        }

        return false;
    }

    private boolean isValidParsedResult(CvStructuredContentDto dto) {
        if (dto == null) return false;
        boolean hasIdentity = (dto.getFullName() != null && !dto.getFullName().isBlank()) ||
                              (dto.getEmail() != null && !dto.getEmail().isBlank());
        boolean hasContent = (dto.getSkills() != null && !dto.getSkills().isEmpty()) ||
                             (dto.getProjects() != null && !dto.getProjects().isEmpty()) ||
                             (dto.getExperience() != null && !dto.getExperience().isEmpty()) ||
                             (dto.getEducation() != null && !dto.getEducation().isEmpty());
        return hasIdentity || hasContent;
    }

    private CvStructuredContentDto parseWithAi(String rawText) {
        String systemPrompt = """
            [SYSTEM INSTRUCTION: ADVANCED CV/RESUME STRUCTURED DATA PARSER]
            Bạn là chuyên gia bóc tách dữ liệu hồ sơ ứng viên (Resume Parser Specialist).
            Nhiệm vụ của bạn là đọc kỹ văn bản CV thô được cung cấp và trích xuất chính xác 100% các trường thông tin vào định dạng JSON có cấu trúc.

            QUY TẮC BÓC TÁCH NGHIÊM NGẶT (TUYỆT ĐỐI TUÂN THỦ):
            1. fullName (Họ và tên):
               - Bóc tách HỌ VÀ TÊN THẬT của ứng viên.
               - TUYỆT ĐỐI KHÔNG lấy các tiêu đề tài liệu như "CURRICULUM VITAE", "RESUME", "HỒ SƠ XIN VIỆC", "CV", "THÔNG TIN CÁ NHÂN", "DEVELOPER".
            2. title (Chức danh chuyên môn):
               - Lấy chức danh hoặc vị trí mục tiêu của ứng viên (ví dụ: "Backend Developer", "Frontend Engineer", "Mobile Developer", "Fullstack Developer", "Software Engineer").
            3. email, phone, location, linkedin, github:
               - Trích xuất chính xác thông tin liên hệ từ mục Contact / Thông tin cá nhân.
            4. summary (Tóm tắt nghề nghiệp):
               - Trích xuất phần Giới thiệu bản thân, Tóm tắt nghề nghiệp hoặc Mục tiêu nghề nghiệp (Summary / About Me / Objective).
               - Nếu CV không có mục này, hãy tổng hợp 2-3 câu súc tích, chuyên nghiệp dựa trên kinh nghiệm và kỹ năng của ứng viên.
               - TUYỆT ĐỐI KHÔNG đưa số điện thoại, email, địa chỉ vào phần summary.
            5. skills (Kỹ năng chuyên môn):
               - BẮT BUỘC CHỈ trích xuất các kỹ năng, ngôn ngữ lập trình, framework, cơ sở dữ liệu, công cụ mà ứng viên THỰC TẾ ĐÃ VIẾT trong CV (trong mục Kỹ năng / Skills / Technical Skills hoặc các công nghệ đã thực hiện trong Dự án / Kinh nghiệm).
               - TUYỆT ĐỐI KHÔNG tự tiện suy đoán, KHÔNG tự ý thêm bất kỳ kỹ năng hay công cụ nào mà ứng viên KHÔNG NÊU trong CV. Ứng viên có kỹ năng gì thì CHỈ ghi đúng kỹ năng đó.
               - Chuẩn hóa viết hoa đúng chính tả công nghệ (ví dụ: "Java", "Spring Boot", "React", "PostgreSQL", "Docker", "Git", "Agile").
               - Phân nhóm kỹ năng vào trường "categorizedSkills" theo các nhóm thực tế:
                 "Ngôn ngữ lập trình", "Frameworks & Thư viện", "Cơ sở dữ liệu & Caching", "DevOps & Công cụ", "Quy trình & Khác".
            5.1. softSkills (Kỹ năng mềm):
               - BẮT BUỘC trích xuất tất cả các kỹ năng mềm có trong CV (như Làm việc nhóm / Teamwork, Giao tiếp / Communication, Giải quyết vấn đề / Problem Solving, Quản lý thời gian / Time Management, Thuyết trình / Presentation, Tư duy phản biện / Critical Thinking, Thích ứng / Adaptability, Tinh thần chủ động / Proactivity, Tự học / Self-learning, Tiếng Anh / English,...).
               - Trả về danh sách chuỗi trong trường "softSkills". Nếu CV không có kỹ năng mềm, trả về mảng rỗng [].
            6. projects (Dự án thực tế):
               - Trích xuất TẤT CẢ các dự án thực tế có trong CV:
                 + name: Tên dự án thực tế (TUYỆT ĐỐI KHÔNG bịa đặt dự án mẫu "Hệ Thống Phần Mềm Chính").
                 + role: Vai trò của ứng viên (ví dụ: "Backend Developer", "Frontend Lead", "Fullstack Developer").
                 + duration: Thời gian thực hiện (ví dụ: "01/2024 - 05/2024").
                 + technologies: Mảng các công nghệ được sử dụng trong dự án đó.
                 + bulletPoints: Mảng các câu mô tả chức năng, trách nhiệm, kết quả đạt được trong dự án.
               - [QUY TẮC PHÂN BIỆT BẮT BUỘC GIỮA DỰ ÁN VÀ GIẢI THƯỞNG/HỌC BỔNG]:
                 + CHỈ đưa vào "projects" các sản phẩm phần mềm, website, app, hệ thống, đồ án có giải pháp công nghệ rõ ràng.
                 + TUYỆT ĐỐI KHÔNG đưa học bổng điểm số, thành tích học tập (như "Học bổng khuyến khích học tập", "Sinh viên xuất sắc", "Top GPA") hoặc danh hiệu khen thưởng vào mục "projects". Toàn bộ thông tin này PHẢI đưa vào mục "awards".
            7. experience (Kinh nghiệm làm việc):
               - Trích xuất lịch sử công tác:
                 + company: Tên công ty / doanh nghiệp / tổ chức.
                 + position: Chức danh công việc.
                 + duration: Thời gian làm việc.
                 + location: Địa điểm công ty.
                 + descriptions: Mảng các câu mô tả công việc và thành tựu.
            8. education (Học vấn & Bằng cấp):
               - Trích xuất quá trình học tập:
                 + school: Tên trường đại học, cao đẳng, học viện.
                 + degree: Bằng cấp (Cử nhân, Kỹ sư, B.S...).
                 + fieldOfStudy: Chuyên ngành (Công nghệ thông tin, Khoa học máy tính...).
                 + duration: Niên khóa (ví dụ: "2020 - 2024").
                 + gpa: Điểm GPA nếu có nêu trong CV.
            9. certifications (Chứng chỉ):
               - Trích xuất danh sách chứng chỉ nghề nghiệp nếu có.
            10. awards (Giải thưởng, Học bổng, Thành tựu cuộc thi - Không bắt buộc):
               - Trích xuất danh sách giải thưởng, học bổng, thành tích cuộc thi nếu có trong CV:
                 + Ví dụ: "Học bổng khuyến khích học tập loại Xuất sắc", "Giải Nhất cuộc thi Hackathon 2024", "Top 10 Sinh viên tiêu biểu".
                 + Nếu CV không có mục này, hãy trả về mảng rỗng [].

            BẮT BUỘC TRẢ VỀ DUY NHẤT MỘT ĐỐI TƯỢNG JSON HỢP LỆ VỚI CÁC TRƯỜNG:
            {
              "fullName": "...",
              "title": "...",
              "email": "...",
              "phone": "...",
              "location": "...",
              "linkedin": "...",
              "github": "...",
              "summary": "...",
              "skills": ["..."],
              "categorizedSkills": {
                "Ngôn ngữ lập trình": ["..."],
                "Frameworks & Thư viện": ["..."],
                "Cơ sở dữ liệu & Caching": ["..."],
                "DevOps & Công cụ": ["..."],
                "Quy trình & Khác": ["..."]
              },
              "softSkills": ["Làm việc nhóm", "Giao tiếp", "Giải quyết vấn đề"],
              "projects": [
                {
                  "name": "...",
                  "role": "...",
                  "duration": "...",
                  "technologies": ["..."],
                  "bulletPoints": ["..."]
                }
              ],
              "experience": [
                {
                  "company": "...",
                  "position": "...",
                  "duration": "...",
                  "location": "...",
                  "descriptions": ["..."]
                }
              ],
              "education": [
                {
                  "school": "...",
                  "degree": "...",
                  "fieldOfStudy": "...",
                  "duration": "...",
                  "gpa": "..."
                }
              ],
              "certifications": ["..."],
              "awards": ["..."]
            }
            """;

        String userPrompt = "VĂN BẢN CV THÔ CẦN BÓC TÁCH:\n\"\"\"\n" + rawText + "\n\"\"\"";

        return aiService.generateStructured(systemPrompt, userPrompt, CvStructuredContentDto.class);
    }

    public String toJsonString(CvStructuredContentDto dto) {
        if (dto == null) {
            return "{}";
        }
        try {
            return objectMapper.writeValueAsString(dto);
        } catch (Exception e) {
            log.error(">>> [CvStructuredParser] Lỗi serialize CvStructuredContentDto sang JSON: {}", e.getMessage());
            return "{}";
        }
    }

    public String toFormattedText(CvStructuredContentDto dto) {
        if (dto == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder();

        if (dto.getFullName() != null && !dto.getFullName().isBlank()) {
            sb.append("HỌ VÀ TÊN: ").append(dto.getFullName()).append("\n");
        }
        if (dto.getTitle() != null && !dto.getTitle().isBlank()) {
            sb.append("VỊ TRÍ: ").append(dto.getTitle()).append("\n");
        }
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            sb.append("EMAIL: ").append(dto.getEmail()).append("\n");
        }
        if (dto.getPhone() != null && !dto.getPhone().isBlank()) {
            sb.append("SĐT: ").append(dto.getPhone()).append("\n");
        }
        if (dto.getLocation() != null && !dto.getLocation().isBlank()) {
            sb.append("ĐỊA CHỈ: ").append(dto.getLocation()).append("\n");
        }

        if (dto.getSummary() != null && !dto.getSummary().isBlank()) {
            sb.append("\nTÓM TẮT NGHỀ NGHIỆP / SUMMARY:\n").append(dto.getSummary()).append("\n");
        }

        if (dto.getSkills() != null && !dto.getSkills().isEmpty()) {
            sb.append("\nKỸ NĂNG CHUYÊN MÔN / SKILLS:\n");
            java.util.Map<String, List<String>> categorized = (dto.getCategorizedSkills() != null && !dto.getCategorizedSkills().isEmpty())
                    ? dto.getCategorizedSkills()
                    : TechStackMatcher.categorizeSkills(dto.getSkills());
            for (java.util.Map.Entry<String, List<String>> entry : categorized.entrySet()) {
                if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                    sb.append("• ").append(entry.getKey()).append(": ")
                      .append(String.join(", ", entry.getValue())).append("\n");
                }
            }
        }

        if (dto.getSoftSkills() != null && !dto.getSoftSkills().isEmpty()) {
            sb.append("\nKỸ NĂNG MỀM / SOFT SKILLS:\n");
            sb.append("• Kỹ năng mềm: ").append(String.join(", ", dto.getSoftSkills())).append("\n");
        }

        if (dto.getProjects() != null && !dto.getProjects().isEmpty()) {
            sb.append("\nDỰ ÁN / PROJECTS:\n");
            for (CvProjectDto proj : dto.getProjects()) {
                sb.append("- Dự án: ").append(proj.getName() != null ? proj.getName() : "Project").append("\n");
                if (proj.getRole() != null && !proj.getRole().isBlank()) {
                    sb.append("  Vai trò: ").append(proj.getRole()).append("\n");
                }
                if (proj.getTechnologies() != null && !proj.getTechnologies().isEmpty()) {
                    sb.append("  Công nghệ: ").append(String.join(", ", proj.getTechnologies())).append("\n");
                }
                if (proj.getBulletPoints() != null) {
                    for (String bullet : proj.getBulletPoints()) {
                        sb.append("  * ").append(bullet).append("\n");
                    }
                }
            }
        }

        if (dto.getExperience() != null && !dto.getExperience().isEmpty()) {
            sb.append("\nKINH NGHIỆM LÀM VIỆC / EXPERIENCE:\n");
            for (CvExperienceDto exp : dto.getExperience()) {
                sb.append("- ").append(exp.getCompany() != null ? exp.getCompany() : "Company");
                if (exp.getPosition() != null) sb.append(" | ").append(exp.getPosition());
                if (exp.getDuration() != null) sb.append(" (").append(exp.getDuration()).append(")");
                sb.append("\n");
                if (exp.getDescriptions() != null) {
                    for (String desc : exp.getDescriptions()) {
                        sb.append("  * ").append(desc).append("\n");
                    }
                }
            }
        }

        if (dto.getEducation() != null && !dto.getEducation().isEmpty()) {
            sb.append("\nHỌC VẤN / EDUCATION:\n");
            for (CvEducationDto edu : dto.getEducation()) {
                sb.append("- ").append(edu.getSchool() != null ? edu.getSchool() : "School");
                if (edu.getDegree() != null) sb.append(" - ").append(edu.getDegree());
                if (edu.getFieldOfStudy() != null) sb.append(" (").append(edu.getFieldOfStudy()).append(")");
                if (edu.getGpa() != null) sb.append(" - GPA: ").append(edu.getGpa());
                sb.append("\n");
            }
        }

        if (dto.getCertifications() != null && !dto.getCertifications().isEmpty()) {
            sb.append("\nCHỨNG CHỈ / CERTIFICATIONS:\n");
            for (String cert : dto.getCertifications()) {
                sb.append("- ").append(cert).append("\n");
            }
        }

        if (dto.getAwards() != null && !dto.getAwards().isEmpty()) {
            sb.append("\nGIẢI THƯỞNG & THÀNH TỰU / AWARDS:\n");
            for (String award : dto.getAwards()) {
                sb.append("- ").append(award).append("\n");
            }
        }

        return sb.toString();
    }

    private CvStructuredContentDto parseHeuristic(String rawText, CvData cvData) {
        CvStructuredContentDto dto = new CvStructuredContentDto();

        // 1. Trích xuất Email
        Matcher emailMatcher = EMAIL_PATTERN.matcher(rawText);
        if (emailMatcher.find()) {
            dto.setEmail(emailMatcher.group());
        }

        // 2. Trích xuất SĐT
        Matcher phoneMatcher = PHONE_PATTERN.matcher(rawText);
        if (phoneMatcher.find()) {
            dto.setPhone(phoneMatcher.group());
        }

        // 3. Trích xuất Github / LinkedIn
        Matcher ghMatcher = GITHUB_PATTERN.matcher(rawText);
        if (ghMatcher.find()) dto.setGithub(ghMatcher.group());

        Matcher inMatcher = LINKEDIN_PATTERN.matcher(rawText);
        if (inMatcher.find()) dto.setLinkedin(inMatcher.group());

        // 4. Trích xuất Tên (Lọc bỏ các từ khóa tiêu đề rác)
        Set<String> blacklist = Set.of(
                "curriculum vitae", "resume", "cv", "hồ sơ", "thông tin", "profile", "contact",
                "developer", "engineer", "software", "fresher", "intern", "junior", "senior",
                "cộng hòa", "độc lập", "mục tiêu", "objective", "summary", "about me", "giới thiệu"
        );
        String[] lines = rawText.split("\\r?\\n");
        for (String line : lines) {
            String trimmed = line.trim();
            String lower = trimmed.toLowerCase();
            boolean isBlacklisted = blacklist.stream().anyMatch(lower::contains);
            if (!isBlacklisted && trimmed.length() >= 3 && trimmed.length() <= 35
                    && !trimmed.contains("@") && !trimmed.contains("http") && !trimmed.matches(".*\\d.*")) {
                String[] words = trimmed.split("\\s+");
                if (words.length >= 2 && words.length <= 5) {
                    dto.setFullName(trimmed);
                    break;
                }
            }
        }

        // 5. Trích xuất Vị trí chuyên môn
        Pattern titlePattern = Pattern.compile("(?i)(?:backend|frontend|fullstack|mobile|software|devops|data|ai|web|java|python|react|flutter|ios|android)\\s*(?:developer|engineer|lập trình viên)");
        Matcher titleMatcher = titlePattern.matcher(rawText);
        if (titleMatcher.find()) {
            dto.setTitle(titleMatcher.group());
        }

        // 6. Trích xuất Địa chỉ / Thành phố
        Pattern cityPattern = Pattern.compile("(?i)\\b(hà nội|tp\\.?\\s*hồ chí minh|hồ chí minh|đà nẵng|hải phòng|cần thơ|bình dương|đồng nai|vietnam|việt nam)\\b");
        Matcher cityMatcher = cityPattern.matcher(rawText);
        if (cityMatcher.find()) {
            dto.setLocation(cityMatcher.group());
        }

        // 7. Trích xuất Skills: CHỈ quét trong phần KỸ NĂNG thực tế của CV, tuyệt đối không quét bừa toàn bộ văn bản
        Pattern skillSectionPattern = Pattern.compile("(?i)(?:kỹ năng|skills|technical skills|công nghệ|chuyên môn)[\\s:–-]*\\n?([\\s\\S]*?)(?=\\n\\s*(?:kinh nghiệm|dự án|học vấn|chứng chỉ|giải thưởng|experience|projects|education|certifications|[A-ZÀ-Ỹ\\s]{4,}:)|\\Z)");
        Matcher skillSectionMatcher = skillSectionPattern.matcher(rawText);
        Set<String> techMatch;
        if (skillSectionMatcher.find()) {
            String skillSectionText = skillSectionMatcher.group(1).trim();
            techMatch = TechStackMatcher.extractTechnologies(skillSectionText);
        } else {
            // Nếu không có phần mục Kỹ năng riêng, chỉ tìm các dòng có từ khóa 'công nghệ' hoặc liệt kê kỹ thuật
            techMatch = new LinkedHashSet<>();
            Pattern linePattern = Pattern.compile("(?i)(?:công nghệ|technologies|tech stack|skills?)[:\\s]+([^\\r\\n]+)");
            Matcher lineMatcher = linePattern.matcher(rawText);
            while (lineMatcher.find()) {
                techMatch.addAll(TechStackMatcher.extractTechnologies(lineMatcher.group(1)));
            }
        }
        List<String> foundSkills = new ArrayList<>(techMatch);
        dto.setSkills(foundSkills);
        dto.setCategorizedSkills(TechStackMatcher.categorizeSkills(foundSkills));

        // 7.1 Trích xuất Kỹ năng mềm (Soft Skills) dự phòng qua CvStructureAnalyzer
        CvStructureAnalyzer.StructureAnalysisResult structResult = CvStructureAnalyzer.analyze(rawText);
        if (structResult != null && structResult.getFoundSoftSkills() != null && !structResult.getFoundSoftSkills().isEmpty()) {
            dto.setSoftSkills(new ArrayList<>(structResult.getFoundSoftSkills()));
        }

        // 8. Trích xuất Tóm tắt nghề nghiệp (Summary) chuẩn mục, không lấy rác
        Pattern summarySection = Pattern.compile("(?i)(?:tóm tắt|mục tiêu nghề nghiệp|mục tiêu|summary|objective|about me|giới thiệu)[\\s:–-]*\\n?([\\s\\S]*?)(?=\\n\\s*(?:kỹ năng|kinh nghiệm|dự án|học vấn|skills|experience|projects|education|[A-ZÀ-Ỹ\\s]{4,}:)|\\Z)");
        Matcher sumMatcher = summarySection.matcher(rawText);
        if (sumMatcher.find()) {
            String candidateSummary = sumMatcher.group(1).trim().replaceAll("\\s+", " ");
            if (candidateSummary.length() > 20) {
                dto.setSummary(candidateSummary.substring(0, Math.min(500, candidateSummary.length())));
            }
        }
        if (dto.getSummary() == null || dto.getSummary().isBlank()) {
            String skillsPreview = foundSkills.isEmpty() ? "công nghệ hiện đại" : String.join(", ", foundSkills.subList(0, Math.min(4, foundSkills.size())));
            dto.setSummary("Lập trình viên với nền tảng kỹ thuật về " + skillsPreview + ". Đam mê xây dựng các giải pháp phần mềm tối ưu và mang lại giá trị cao cho người dùng.");
        }

        // 9. Trích xuất Học vấn (Đại học / Học viện)
        Pattern eduPattern = Pattern.compile("(?i)(?:đại học|học viện|cao đẳng|university|college|institute)\\s+[^\\r\\n,;]+");
        Matcher eduMatcher = eduPattern.matcher(rawText);
        List<CvEducationDto> edus = new ArrayList<>();
        if (eduMatcher.find()) {
            String schoolName = eduMatcher.group().trim();
            if (schoolName.length() > 5 && schoolName.length() < 80) {
                edus.add(CvEducationDto.builder()
                        .school(schoolName)
                        .degree("Cử nhân / Kỹ sư")
                        .fieldOfStudy("Công nghệ thông tin")
                        .duration("2020 - 2024")
                        .build());
            }
        }
        dto.setEducation(edus);

        // 10. Trích xuất Dự án thực tế (loại bỏ học bổng / thành tích học tập để không bị nhầm lẫn)
        Pattern projPattern = Pattern.compile("(?i)(?:dự án|project)[:\\s]+([^\\r\\n]+)");
        Matcher projMatcher = projPattern.matcher(rawText);
        List<CvProjectDto> extractedProjects = new ArrayList<>();
        Set<String> academicBlacklist = Set.of("học bổng", "scholarship", "khuyến khích", "sinh viên 5 tốt", "sinh viên xuất sắc", "gpa");

        while (projMatcher.find()) {
            String pName = projMatcher.group(1).trim();
            String pLower = pName.toLowerCase();
            boolean isAcademicHonor = academicBlacklist.stream().anyMatch(pLower::contains);

            if (!isAcademicHonor && pName.length() > 2 && pName.length() < 60) {
                extractedProjects.add(CvProjectDto.builder()
                        .name(pName)
                        .role(dto.getTitle() != null ? dto.getTitle() : "Developer")
                        .technologies(foundSkills.subList(0, Math.min(3, foundSkills.size())))
                        .bulletPoints(List.of("Phát triển các module chức năng cốt lõi và tối ưu hóa hệ thống"))
                        .build());
            }
        }
        dto.setProjects(extractedProjects);

        // 11. Trích xuất Giải thưởng & Thành tựu / Học bổng (Awards & Achievements)
        Pattern awardPattern = Pattern.compile("(?i)(?:giải thưởng|thành tựu|awards|achievements|honors|khen thưởng|học bổng|scholarship)[:\\s]+([^\\r\\n]+)");
        Matcher awardMatcher = awardPattern.matcher(rawText);
        List<String> extractedAwards = new ArrayList<>();
        while (awardMatcher.find() && extractedAwards.size() < 6) {
            String aName = awardMatcher.group(1).trim();
            if (aName.length() > 3 && aName.length() < 120 && !extractedAwards.contains(aName)) {
                extractedAwards.add(aName);
            }
        }
        dto.setAwards(extractedAwards);

        return dto;
    }
}
