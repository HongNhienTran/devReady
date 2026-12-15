package com.devready.ai.cv;

import com.devready.ai.cv.dto.CvEducationDto;
import com.devready.ai.cv.dto.CvExperienceDto;
import com.devready.ai.cv.dto.CvProjectDto;
import com.devready.ai.cv.dto.CvStructuredContentDto;
import com.devready.ai.service.AiService;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@Slf4j
public class CvStructuredParser {

    private final ObjectMapper objectMapper;
    private final AiService aiService;

    public CvStructuredParser(AiService aiService) {
        this.aiService = aiService;
        this.objectMapper = new ObjectMapper()
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    public CvStructuredContentDto parse(String rawText, String cachedStructuredContent) {
        // 1. Nếu đã có structuredContent dạng JSON, deserialize trực tiếp
        if (cachedStructuredContent != null && !cachedStructuredContent.isBlank()) {
            try {
                CvStructuredContentDto cached = objectMapper.readValue(cachedStructuredContent, CvStructuredContentDto.class);
                if (cached != null) {
                    normalizeAndCategorizeSkills(cached);
                    return cached;
                }
            } catch (Exception e) {
                log.warn(">>> [CvStructuredParser] Không thể parse JSON structuredContent cũ: {}", e.getMessage());
            }
        }

        String safeRawText = rawText != null ? rawText : "";
        if (safeRawText.isBlank()) {
            return new CvStructuredContentDto();
        }

        // 2. Bóc tách trực tiếp từ văn bản gốc CV bằng AI (không fallback heuristic/mockup nếu AI lỗi)
        if (aiService == null || !aiService.isAvailable()) {
            log.error(">>> [CvStructuredParser] Dịch vụ AI Gateway hiện không khả dụng.");
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR,
                    "Dịch vụ AI Gateway hiện không khả dụng, không thể bóc tách cấu trúc CV.");
        }

        try {
            log.info(">>> [CvStructuredParser] Tiến hành bóc tách CV chính xác bằng AI từ văn bản gốc...");
            CvStructuredContentDto aiParsed = parseWithAi(safeRawText);
            if (aiParsed == null || !isValidParsedResult(aiParsed)) {
                log.error(">>> [CvStructuredParser] Kết quả bóc tách CV từ AI rỗng hoặc không hợp lệ.");
                throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR,
                        "AI không thể bóc tách được nội dung hợp lệ từ CV này. Vui lòng thử lại sau.");
            }
            normalizeAndCategorizeSkills(aiParsed);
            log.info(">>> [CvStructuredParser] Đã bóc tách thành công CV bằng AI với đúng dữ liệu thực tế của ứng viên.");
            return aiParsed;
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error(">>> [CvStructuredParser] Trích xuất qua AI gặp sự cố: {}", e.getMessage(), e);
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR,
                    "Lỗi khi gọi AI bóc tách cấu trúc CV: " + e.getMessage());
        }
    }

    public CvStructuredContentDto parse(String rawText) {
        return parse(rawText, null);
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

        Map<String, List<String>> cleanCategorized = new LinkedHashMap<>();
        if (dto.getCategorizedSkills() != null) {
            for (Map.Entry<String, List<String>> entry : dto.getCategorizedSkills().entrySet()) {
                if (entry.getKey() == null || entry.getKey().isBlank() || entry.getValue() == null) {
                    continue;
                }
                List<String> groupClean = new ArrayList<>();
                for (String skill : entry.getValue()) {
                    if (skill != null && !skill.isBlank()) {
                        String trimmed = skill.trim();
                        if (groupClean.stream().noneMatch(existing -> existing.equalsIgnoreCase(trimmed))) {
                            groupClean.add(trimmed);
                        }
                    }
                }
                if (!groupClean.isEmpty()) {
                    cleanCategorized.put(entry.getKey().trim(), groupClean);
                }
            }
        }

        List<String> rawSkills = dto.getSkills();
        if (cleanCategorized.isEmpty() && rawSkills != null && !rawSkills.isEmpty()) {
            List<String> flatClean = new ArrayList<>();
            for (String skill : rawSkills) {
                if (skill != null && !skill.isBlank()) {
                    String trimmed = skill.trim();
                    if (flatClean.stream().noneMatch(existing -> existing.equalsIgnoreCase(trimmed))) {
                        flatClean.add(trimmed);
                    }
                }
            }
            if (!flatClean.isEmpty()) {
                cleanCategorized.put("Kỹ năng chuyên môn", flatClean);
            }
        }

        dto.setCategorizedSkills(cleanCategorized);

        // Đồng bộ danh sách phẳng từ categorizedSkills để tránh trùng lặp
        List<String> canonicalFlat = new ArrayList<>();
        for (List<String> groupList : cleanCategorized.values()) {
            for (String s : groupList) {
                if (canonicalFlat.stream().noneMatch(existing -> existing.equalsIgnoreCase(s))) {
                    canonicalFlat.add(s);
                }
            }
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

        if ((dto.getSkills() != null && !dto.getSkills().isEmpty())
                || (dto.getCategorizedSkills() != null && !dto.getCategorizedSkills().isEmpty())) {
            sb.append("\nKỸ NĂNG CHUYÊN MÔN / SKILLS:\n");
            if (dto.getCategorizedSkills() != null && !dto.getCategorizedSkills().isEmpty()) {
                for (Map.Entry<String, List<String>> entry : dto.getCategorizedSkills().entrySet()) {
                    if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                        sb.append("• ").append(entry.getKey()).append(": ")
                          .append(String.join(", ", entry.getValue())).append("\n");
                    }
                }
            } else {
                sb.append("• Kỹ năng chuyên môn: ").append(String.join(", ", dto.getSkills())).append("\n");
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
}
