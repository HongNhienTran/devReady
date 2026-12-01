package com.devready.interview;

import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.impl.InterviewServiceImpl;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.entity.CvData;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.lenient;

/** Trích xuất kỹ năng CV dùng để chọn câu hỏi phỏng vấn (L3). */
@ExtendWith(MockitoExtension.class)
class CvSkillExtractionTest {

    @Mock
    private CvAnalysisRepository cvAnalysisRepository;
    @Mock
    private CvDataRepository cvDataRepository;
    @Mock
    private InterviewQuestionBankRepository questionBankRepository;
    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private InterviewServiceImpl interviewService;

    private final UUID cvId = UUID.randomUUID();

    private static final List<String> BANK_CATEGORIES = List.of(
            "C#", "C++", "CSS", "Django", "Flutter", "Golang", "GraphQL", "HTML", "Java", "JavaScript",
            "NestJS", "Next.js", "Node.js", "Python", "React", "React Native", "TypeScript");

    private List<String> extract(UUID id, String position) {
        String joined = ReflectionTestUtils.invokeMethod(interviewService, "extractCvSkills", id, position);
        assertNotNull(joined);
        return Arrays.stream(joined.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    private void analysis(String matchedSkills) {
        lenient().when(cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId))
                .thenReturn(Optional.of(CvAnalysis.builder().matchedSkills(matchedSkills).build()));
    }

    private void cvText(String extractedText, String skills) {
        lenient().when(cvDataRepository.findByCvId(cvId))
                .thenReturn(Optional.of(CvData.builder().extractedText(extractedText).skills(skills).build()));
        lenient().when(questionBankRepository.findDistinctCategories()).thenReturn(BANK_CATEGORIES);
    }

    @Test
    @DisplayName("matchedSkills dạng mảng JSON được đọc đúng, không còn ngoặc/nháy")
    void jsonArray_isParsed() {
        analysis("[\"React Native\",\"Expo\",\"Spring Boot\",\"CI/CD\"]");

        List<String> skills = extract(cvId, "Mobile Developer");

        assertEquals(List.of("React Native", "Expo", "Spring Boot", "CI/CD"), skills);
    }

    @Test
    @DisplayName("Chuẩn hóa tên: bỏ phần trong ngoặc, quy bí danh về tên category, bỏ trùng")
    void names_areNormalized() {
        analysis("[\"JavaScript (ES6+)\",\"ReactJS\",\"React.js\",\"HTML5\",\"CSS3\",\"NodeJS\",\"Golang\",\"Go\",\"AWS (S3, EC2)\"]");

        assertEquals(List.of("JavaScript", "React", "HTML", "CSS", "Node.js", "Golang", "AWS"),
                extract(cvId, "Frontend Developer"));
    }

    @Test
    @DisplayName("matchedSkills dạng chuỗi phân tách dấu phẩy (dữ liệu cũ) vẫn đọc được và giống dạng JSON")
    void commaSeparated_sameAsJson() {
        analysis("Java, ReactJS (hooks), SQL");

        assertEquals(List.of("Java", "React", "SQL"), extract(cvId, "Backend Developer"));
    }

    @Test
    @DisplayName("matchedSkills rỗng '[]' thì chuyển sang tìm category trong văn bản CV, theo thứ tự xuất hiện")
    void emptyAnalysis_fallsBackToCategoriesFoundInCvText() {
        analysis("[]");
        String text = "NGUYEN VAN A\nIntern Web Developer\n0775202289\n"
                + "Skills: ReactJS, TypeScript, HTML5 and a bit of Golang.\nProjects: JavaScript game.";
        cvText(text, text.substring(0, 40));

        List<String> skills = extract(cvId, "Frontend Developer");

        assertEquals(List.of("React", "TypeScript", "HTML", "Golang", "JavaScript"), skills,
                "Không lấy họ tên, số điện thoại; 'JavaScript' không kéo theo 'Java'");
    }

    @Test
    @DisplayName("Văn bản CV không có kỹ năng nhận ra được thì dùng danh sách mặc định theo vị trí")
    void unrecognisedText_usesPositionDefaults() {
        analysis(null);
        cvText("MINH NGUYỄN\nTP. Hồ Chí Minh\nĐiện thoại: 0965454323", "MINH NGUYỄN");

        List<String> skills = extract(cvId, "Frontend Developer");

        assertTrue(skills.contains("React") && skills.contains("HTML") && skills.contains("CSS"), skills.toString());
        assertFalse(skills.stream().anyMatch(s -> s.contains("MINH") || s.matches(".*\\d{5,}.*")), skills.toString());
    }

    @Test
    @DisplayName("Không có CV: danh sách mặc định cũng được chuẩn hóa về tên category")
    void noCv_defaultsAreNormalized() {
        List<String> skills = extract(null, "Frontend Developer");

        assertEquals(List.of("React", "TypeScript", "Next.js", "JavaScript", "HTML", "CSS"), skills);
        assertEquals("Java", extract(null, "Backend Developer").get(0));
    }
}
