package com.devready.resume.service;

import com.devready.ai.cv.TechStackMatcher;
import com.devready.resume.dto.response.CvEducationDto;
import com.devready.resume.dto.response.CvExperienceDto;
import com.devready.resume.dto.response.CvProjectDto;
import com.devready.resume.dto.response.CvStructuredContentDto;
import com.devready.resume.entity.CvData;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@Slf4j
public class CvStructuredParser {

    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final Pattern EMAIL_PATTERN = Pattern.compile("(?i)[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}");
    private static final Pattern PHONE_PATTERN = Pattern.compile("(\\+84|84|0)\\s?(\\d{1,3})[\\s.-]?(\\d{3})[\\s.-]?(\\d{3,4})\\b");
    private static final Pattern GITHUB_PATTERN = Pattern.compile("(?i)https?:\\/\\/(www\\.)?github\\.com\\/[a-zA-Z0-9_-]+");
    private static final Pattern LINKEDIN_PATTERN = Pattern.compile("(?i)https?:\\/\\/(www\\.)?linkedin\\.com\\/in\\/[a-zA-Z0-9_-]+");

    public CvStructuredContentDto parse(CvData cvData) {
        if (cvData == null) {
            return new CvStructuredContentDto();
        }

        // 1. Nếu đã có structuredContent dạng JSON, deserialize trực tiếp
        if (cvData.getStructuredContent() != null && !cvData.getStructuredContent().isBlank()) {
            try {
                return objectMapper.readValue(cvData.getStructuredContent(), CvStructuredContentDto.class);
            } catch (Exception e) {
                log.warn(">>> [CvStructuredParser] Không thể parse JSON structuredContent cũ, chuyển sang heuristic parser: {}", e.getMessage());
            }
        }

        // 2. Parse heuristic từ extractedText
        String rawText = cvData.getExtractedText() != null ? cvData.getExtractedText() : "";
        return parseHeuristic(rawText, cvData);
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
            sb.append(String.join(", ", dto.getSkills())).append("\n");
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

        // 4. Trích xuất Tên (dòng đầu tiên có chữ)
        String[] lines = rawText.split("\\r?\\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.length() > 2 && trimmed.length() < 40 && !trimmed.contains("@") && !trimmed.contains("http")) {
                dto.setFullName(trimmed);
                break;
            }
        }

        // 5. Trích xuất Skills bằng TechStackMatcher
        Set<String> techMatch = TechStackMatcher.extractTechnologies(rawText);
        List<String> foundSkills = new ArrayList<>(techMatch);
        dto.setSkills(foundSkills);

        // 6. Summary mặc định nếu có
        dto.setSummary(cvData.getExtractedText() != null && cvData.getExtractedText().length() > 100
                ? cvData.getExtractedText().substring(0, Math.min(300, cvData.getExtractedText().length())).trim() + "..."
                : "Lập trình viên đam mê phát triển phần mềm với nền tảng kỹ thuật vững chắc.");

        // 7. Tạo mock template project nếu chưa có
        List<CvProjectDto> sampleProjects = new ArrayList<>();
        sampleProjects.add(CvProjectDto.builder()
                .name("Hệ Thống Phần Mềm Chính")
                .role("Developer")
                .technologies(foundSkills.subList(0, Math.min(4, foundSkills.size())))
                .bulletPoints(Arrays.asList(
                        "Phát triển các module chức năng cốt lõi đáp ứng yêu cầu người dùng",
                        "Tối ưu hóa hiệu năng truy vấn dữ liệu và tích hợp API hệ thống"
                ))
                .build());
        dto.setProjects(sampleProjects);

        return dto;
    }
}
