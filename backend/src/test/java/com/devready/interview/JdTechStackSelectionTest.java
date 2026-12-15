package com.devready.interview;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.impl.InterviewQuestionBankServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.lenient;

/**
 * Bước 1 (FIX_PLAN_INTERVIEW): câu kỹ thuật phải theo công nghệ trong JD.
 * Tái hiện phiên ad5d4af0: JD Backend Java + CV React/TypeScript nhưng nhận câu Golang, NestJS, Django, Node.js.
 */
@ExtendWith(MockitoExtension.class)
class JdTechStackSelectionTest {

    /** JD đúng như phiên bị lỗi. */
    private static final String JAVA_JD = """
            Vị trí: Intern/Fresher Backend Developer (Java, Spring Boot, RESTful API, SQL/PostgreSQL, JPA/Hibernate).
            - Tham gia xây dựng và bảo trì hệ thống API phía server, thiết kế cơ sở dữ liệu quan hệ và tối ưu truy vấn SQL.
            - Nắm chắc lập trình hướng đối tượng.""";

    /** Kỹ năng CV của phiên bị lỗi (lấy từ cv_analyses.matched_skills). */
    private static final String FRONTEND_CV_SKILLS = "React, TypeScript, Tailwind CSS, RESTful API, JavaScript (ES6+)";

    private static final Set<String> OTHER_BACKEND_LANGUAGES =
            Set.of("Golang", "NestJS", "Django", "Node.js", "C#", "C++", "FastAPI", "Python");

    @Mock
    private InterviewQuestionBankRepository repository;

    private InterviewQuestionBankServiceImpl service;
    private final List<InterviewQuestionBank> bank = new ArrayList<>();

    @BeforeEach
    void setUp() {
        service = new InterviewQuestionBankServiceImpl(repository, new ObjectMapper());
        lenient().when(repository.findByPositionLevelDifficultyAndKeyword(any(), any(), anyCollection(), any()))
                .thenAnswer(inv -> {
                    TargetLevel level = inv.getArgument(1);
                    Collection<DifficultyLevel> difficulties = inv.getArgument(2);
                    return bank.stream()
                            .filter(q -> q.getTargetLevel() == level && difficulties.contains(q.getDifficultyLevel()))
                            .toList();
                });
        lenient().when(repository.findDistinctCategories())
                .thenAnswer(inv -> bank.stream().map(InterviewQuestionBank::getCategory).distinct().toList());

        // Phân bố giống ngân hàng thật (BACKEND_DEVELOPER, INTERN)
        add("Java", 14, DifficultyLevel.BASIC);
        add("Java", 11, DifficultyLevel.INTERMEDIATE);
        add("Golang", 14, DifficultyLevel.BASIC);
        add("Golang", 5, DifficultyLevel.INTERMEDIATE);
        add("Django", 13, DifficultyLevel.BASIC);
        add("Node.js", 12, DifficultyLevel.BASIC);
        add("FastAPI", 11, DifficultyLevel.BASIC);
        add("Python", 8, DifficultyLevel.BASIC);
        add("C++", 7, DifficultyLevel.BASIC);
        add("NestJS", 5, DifficultyLevel.BASIC);
        add("C#", 5, DifficultyLevel.BASIC);
        add("GraphQL", 4, DifficultyLevel.BASIC);
    }

    private void add(String category, int count, DifficultyLevel difficulty) {
        IntStream.range(0, count).forEach(i -> bank.add(InterviewQuestionBank.builder()
                .id(UUID.randomUUID())
                .question(category + " câu " + difficulty + " số " + i + " là gì?")
                .category(category).tags(category.toLowerCase())
                .targetLevel(TargetLevel.INTERN).difficultyLevel(difficulty)
                .questionType("TECHNICAL").build()));
    }

    private static Set<String> categories(Collection<InterviewQuestionBank> questions) {
        return questions.stream().map(InterviewQuestionBank::getCategory).collect(Collectors.toCollection(TreeSet::new));
    }

    @Test
    @DisplayName("JD Java + CV frontend: không có câu của ngôn ngữ backend khác")
    void javaJdNeverGetsOtherBackendLanguages() {
        for (int attempt = 0; attempt < 20; attempt++) {
            List<InterviewQuestionBank> picked = service.findQuestionsByModules("Backend Developer", "INTERN",
                            JAVA_JD, FRONTEND_CV_SKILLS, EnumSet.allOf(InterviewModule.class), Set.of())
                    .values().stream().flatMap(List::stream).toList();

            Set<String> leaked = categories(picked);
            leaked.retainAll(OTHER_BACKEND_LANGUAGES);
            assertTrue(leaked.isEmpty(), "Lọt câu của ngôn ngữ khác: " + leaked);
            assertTrue(categories(picked).contains("Java"), "Phải có câu Java");
        }
    }

    @Test
    @DisplayName("JD Java: 10 câu đầu đều là Java")
    void javaJdHeadIsJava() {
        List<InterviewQuestionBank> picked = service.findQuestionsForSession("Backend Developer", "INTERN",
                JAVA_JD, FRONTEND_CV_SKILLS, 10);

        assertEquals(10, picked.size());
        assertEquals(Set.of("Java"), categories(picked));
    }

    @Test
    @DisplayName("Câu bù chỉ lấy từ category trung lập (GraphQL), không lấy ngôn ngữ khác")
    void fillerOnlyFromNeutralCategories() {
        List<InterviewQuestionBank> picked = service.findQuestionsForSession("Backend Developer", "INTERN",
                JAVA_JD, FRONTEND_CV_SKILLS, 40);

        assertEquals(Set.of("Java", "GraphQL"), categories(picked));
        assertEquals(29, picked.size(), "25 câu Java + 4 câu GraphQL, phần còn thiếu để LLM sinh");
    }

    @Test
    @DisplayName("Blueprint nhận đúng công nghệ trong JD, không có mảnh câu rác")
    void blueprintTechStacksComeFromJd() {
        InterviewBlueprintDto blueprint = service.buildInterviewBlueprint("Backend Developer", "INTERN",
                JAVA_JD, FRONTEND_CV_SKILLS, List.of(), "");

        List<String> stacks = blueprint.getMatchedTechStacks();
        assertTrue(stacks.contains("Java"), "Thiếu Java: " + stacks);
        assertTrue(stacks.stream().noneMatch(s -> s.contains("Vị trí") || s.contains("(") || s.length() > 40),
                "Có mảnh câu rác: " + stacks);
        assertFalse(stacks.contains("React"), "Kỹ năng frontend của CV không được lấn JD Java: " + stacks);
    }

    @Test
    @DisplayName("Chủ đề ngắn 'Golang' thì không ra câu Java")
    void shortGolangTopic() {
        List<InterviewQuestionBank> picked = service.findQuestionsForSession("Backend Developer", "INTERN",
                "Golang", "Java, Spring Boot", 15);

        assertFalse(categories(picked).contains("Java"), "JD Golang phải thắng kỹ năng Java trong CV");
        assertTrue(categories(picked).contains("Golang"));
    }

    @Test
    @DisplayName("JD không nêu công nghệ thì theo CV: CV Python chỉ ra câu hệ Python và trung lập")
    void noStackInJdFallsBackToCv() {
        List<InterviewQuestionBank> picked = service.findQuestionsForSession("Backend Developer", "INTERN",
                "Xây dựng API cho hệ thống thương mại điện tử, làm việc nhóm tốt.", "Python", 40);

        Set<String> cats = categories(picked);
        assertTrue(cats.contains("Python"));
        assertTrue(Set.of("Python", "Django", "FastAPI", "GraphQL").containsAll(cats), "Lọt ngoài hệ Python: " + cats);
    }
}
