package com.devready.interview;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.service.AiService;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.response.InterviewQuestionResponse;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.enums.InterviewMode;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.*;
import com.devready.interview.service.impl.ContextualTransitionServiceImpl;
import com.devready.interview.service.impl.InterviewQuestionBankServiceImpl;
import com.devready.interview.service.impl.InterviewServiceImpl;
import com.devready.resume.service.ResumeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.Mockito.when;

/**
 * Hồi quy truy vấn Ngân hàng câu hỏi trên PostgreSQL thật (unit test mock repository nên không bắt được lỗi SQL).
 * Dùng DB dùng một lần đã chạy migration; chỉ chạy khi truyền -Dit.pg.url, -Dit.pg.user, -Dit.pg.password.
 * Mọi dữ liệu test tạo ra được rollback.
 */
@DataJpaTest(showSql = false)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({InterviewServiceImpl.class, InterviewQuestionBankServiceImpl.class, InterviewStateMachine.class,
        InterviewQuestionPlanner.class, PositionCompetencyRegistry.class, QuestionDeduplicator.class,
        ContextualTransitionServiceImpl.class, InterviewQuestionBankQueryPostgresIT.Config.class})
@EnabledIfSystemProperty(named = "it.pg.url", matches = ".+")
class InterviewQuestionBankQueryPostgresIT {

    @TestConfiguration
    static class Config {
        @Bean
        ObjectMapper objectMapper() {
            return new ObjectMapper();
        }
    }

    @DynamicPropertySource
    static void pgProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getProperty("it.pg.url"));
        registry.add("spring.datasource.username", () -> System.getProperty("it.pg.user", "devready_user"));
        registry.add("spring.datasource.password", () -> System.getProperty("it.pg.password", ""));
        registry.add("spring.datasource.driver-class-name", () -> "org.postgresql.Driver");
        registry.add("spring.jpa.properties.hibernate.dialect", () -> "org.hibernate.dialect.PostgreSQLDialect");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "none");
        registry.add("spring.flyway.enabled", () -> "false");
    }

    @Autowired
    private InterviewService interviewService;
    @Autowired
    private InterviewQuestionBankService bankService;
    @Autowired
    private InterviewQuestionBankRepository repository;
    @Autowired
    private EntityManager entityManager;
    @Autowired
    private JdbcTemplate jdbc;

    @MockBean
    private InterviewAiEngine aiEngine;
    @MockBean
    private InterviewStreamingService streamingService;
    @MockBean
    private TextToSpeechService textToSpeechService;
    @MockBean
    private ResumeService resumeService;
    @MockBean
    private AiService aiService;

    private float score;

    @BeforeEach
    void setUp() {
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(GeneratedQuestionBatchResult.builder().build());
        when(aiEngine.evaluateAnswer(any(), any(), any(), any(), anyBoolean(), any(), any(), any()))
                .thenAnswer(inv -> AnswerEvaluationResult.builder().score(score).feedback("ok").suggestedAnswer("ok").build());
        // Fixture tối thiểu để test không phụ thuộc dữ liệu có sẵn (rollback sau mỗi test)
        repository.saveAndFlush(fixture("[IT-QUERY] Câu cơ bản Intern?", TargetLevel.INTERN, DifficultyLevel.BASIC));
        repository.saveAndFlush(fixture("[IT-QUERY] Câu cơ bản Fresher?", TargetLevel.FRESHER, DifficultyLevel.BASIC));
    }

    private static InterviewQuestionBank fixture(String text, TargetLevel level, DifficultyLevel difficulty) {
        return InterviewQuestionBank.builder()
                .externalId("it-query-" + UUID.randomUUID())
                .question(text)
                .category("ItQueryCategory")
                .tags("it-query")
                .targetPositions("BACKEND_DEVELOPER")
                .targetLevel(level)
                .difficultyLevel(difficulty)
                .questionType("TECHNICAL")
                .build();
    }

    @Test
    @DisplayName("keyword = null trả về mọi câu đúng vị trí/cấp bậc/độ khó (trước đây lỗi lower(bytea))")
    void nullKeyword_returnsAllMatchingLevelAndDifficulty() {
        List<InterviewQuestionBank> result = repository.findByPositionLevelDifficultyAndKeyword(
                "BACKEND_DEVELOPER", TargetLevel.INTERN, List.of(DifficultyLevel.BASIC), null);

        Long expected = jdbc.queryForObject("SELECT COUNT(*) FROM interview_question_bank "
                + "WHERE UPPER(target_positions) LIKE '%BACKEND_DEVELOPER%' AND target_level = 'INTERN' "
                + "AND difficulty_level = 'BASIC'", Long.class);
        assertEquals(expected.intValue(), result.size());
        assertTrue(result.stream().allMatch(q -> q.getTargetLevel() == TargetLevel.INTERN
                && q.getDifficultyLevel() == DifficultyLevel.BASIC));
    }

    @Test
    @DisplayName("keyword khác null vẫn lọc đúng; position = null không lỗi")
    void keywordAndNullPosition() {
        List<InterviewQuestionBank> matched = repository.findByPositionLevelDifficultyAndKeyword(
                "BACKEND_DEVELOPER", TargetLevel.INTERN, List.of(DifficultyLevel.BASIC), "itquerycategory");
        assertEquals(1, matched.size());
        assertTrue(repository.findByPositionLevelDifficultyAndKeyword(
                "BACKEND_DEVELOPER", TargetLevel.INTERN, List.of(DifficultyLevel.BASIC), "khong-ton-tai-xyz").isEmpty());
        assertFalse(repository.findByPositionLevelDifficultyAndKeyword(
                null, TargetLevel.INTERN, List.of(DifficultyLevel.BASIC), null).isEmpty());
        assertFalse(repository.findByPositionAndDifficulties(null, List.of(DifficultyLevel.BASIC)).isEmpty());
    }

    @Test
    @DisplayName("Kỹ năng CV không khớp và tìm câu thay thế khác chủ đề đều chạy được, không lỗi SQL")
    void noMatchingSkill_andReplacementFallback() {
        assertNotNull(bankService.findQuestionsForSession(
                "Backend Developer", "FRESHER", "khong-ton-tai-xyz", "khong-ton-tai-abc", 40));
        assertNull(bankService.findReplacementQuestion("DevOps Engineer", TargetLevel.FRESHER,
                List.of(DifficultyLevel.ADVANCED), null, "khong-ton-tai", "khong-ton-tai", Set.of()));
    }

    @ParameterizedTest(name = "{0} / {1}")
    @CsvSource({
            "Backend Developer, INTERN", "Backend Developer, FRESHER",
            "Frontend Developer, INTERN", "Frontend Developer, FRESHER",
            "Mobile Developer, INTERN", "Mobile Developer, FRESHER",
            "DevOps Engineer, INTERN", "DevOps Engineer, FRESHER"
    })
    @DisplayName("Bắt đầu phiên và trả lời hết câu (điểm cao/thấp xen kẽ) không lỗi")
    void startAndAnswerWholeSession(String position, String level) {
        UUID candidateId = UUID.randomUUID();
        jdbc.update("INSERT INTO users(id, email) VALUES (?, ?)", candidateId, candidateId + "@it.local");
        Map<String, Boolean> modules = new HashMap<>();
        for (InterviewModule m : InterviewModule.values()) {
            modules.put(m.name(), m != InterviewModule.CODING);
        }

        InterviewSessionResponse session = interviewService.startInterview(candidateId, StartInterviewRequest.builder()
                .position(position).level(level).topic("Kiến thức cốt lõi & Tình huống thực tế")
                .durationMinutes(30).mode(InterviewMode.TEXT_CHAT).modules(modules).build());
        flushAndClear();
        assertFalse(session.getQuestions().isEmpty());

        int index = 0;
        for (InterviewQuestionResponse question : session.getQuestions()) {
            score = (index++ % 2 == 0) ? 95f : 40f;
            interviewService.submitAnswer(candidateId, session.getId(), SubmitAnswerRequest.builder()
                    .questionId(question.getId()).answerText("Câu trả lời kiểm thử của ứng viên.").build());
            flushAndClear();
        }
        assertEquals("COMPLETED", jdbc.queryForObject(
                "SELECT status FROM interview_sessions WHERE id = ?", String.class, session.getId()));
    }

    /** Mô phỏng ranh giới giữa các request: ghi xuống DB (lộ lỗi SQL/ràng buộc) rồi xóa persistence context. */
    private void flushAndClear() {
        entityManager.flush();
        entityManager.clear();
    }
}
