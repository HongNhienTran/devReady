package com.devready.interview;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.service.AiService;
import com.devready.admin.service.AdminInterviewService;
import com.devready.admin.service.impl.AdminInterviewServiceImpl;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.enums.QuestionType;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewSessionRepository;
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
        ContextualTransitionServiceImpl.class, AdminInterviewServiceImpl.class, InterviewQuestionBankQueryPostgresIT.Config.class})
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

    // ===================== Câu dự phòng (reserve) =====================

    private static final String RESERVE_POSITION = "Zzz Fixture";
    private static final String RESERVE_POSITION_KEY = "ZZZ_FIXTURE";

    @Autowired
    private InterviewSessionRepository sessionRepository;
    @Autowired
    private InterviewQuestionRepository questionRepository;
    @Autowired
    private CandidateRepository candidateRepository;
    @Autowired
    private AdminInterviewService adminInterviewService;

    private InterviewSession newSession() {
        UUID candidateId = UUID.randomUUID();
        jdbc.update("INSERT INTO users(id, email) VALUES (?, ?)", candidateId, candidateId + "@it.local");
        candidateRepository.saveAndFlush(Candidate.builder().id(candidateId).build());
        return sessionRepository.saveAndFlush(InterviewSession.builder()
                .candidateId(candidateId).position(RESERVE_POSITION).level("INTERN")
                .mode(InterviewMode.TEXT_CHAT).status(InterviewStatus.IN_PROGRESS)
                .currentStage(InterviewStage.WARM_UP).currentQuestionIndex(0).build());
    }

    private InterviewQuestion sessionQuestion(InterviewSession session, int order, QuestionType type, String content,
            DifficultyLevel difficulty, UUID reserveOf) {
        return questionRepository.saveAndFlush(InterviewQuestion.builder()
                .session(session).content(content).questionType(type).category("ItQueryCategory")
                .module("FUNDAMENTALS").difficultyLevel(difficulty).orderIndex(order)
                .isReserve(reserveOf != null).parentQuestionId(reserveOf).build());
    }

    private void submit(InterviewSession session, InterviewQuestion question, float answerScore) {
        score = answerScore;
        interviewService.submitAnswer(session.getCandidateId(), session.getId(), SubmitAnswerRequest.builder()
                .questionId(question.getId()).answerText("Câu trả lời kiểm thử của ứng viên.").build());
        flushAndClear();
    }

    private long countRows(UUID sessionId, boolean reserve) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM interview_questions WHERE session_id = ? AND is_reserve = ?",
                Long.class, sessionId, reserve);
    }

    private String contentOf(InterviewQuestion question) {
        String content = jdbc.queryForObject("SELECT content FROM interview_questions WHERE id = ?",
                String.class, question.getId());
        return content;
    }

    @Test
    @DisplayName("L2: câu dự phòng còn nguyên sau warm-up, được dùng để nâng độ khó rồi mới bị xóa")
    void reserveSurvivesAnswersAndIsUsedForUpgrade() {
        InterviewSession session = newSession();
        InterviewQuestion warmUp = sessionQuestion(session, 1, QuestionType.WARM_UP, "Warm-up?", DifficultyLevel.BASIC, null);
        InterviewQuestion q2 = sessionQuestion(session, 2, QuestionType.TECHNICAL, "Câu kỹ thuật 1?", DifficultyLevel.BASIC, null);
        InterviewQuestion q3 = sessionQuestion(session, 3, QuestionType.TECHNICAL, "Câu kỹ thuật 2?", DifficultyLevel.BASIC, null);
        sessionQuestion(session, 3, QuestionType.TECHNICAL, "Câu dự phòng cho câu 2?",
                DifficultyLevel.INTERMEDIATE, q3.getId());
        flushAndClear();

        submit(session, warmUp, 75f);
        assertEquals(1, countRows(session.getId(), true), "Reserve không được bị xóa sau warm-up");

        submit(session, q2, 95f);
        assertEquals("Câu dự phòng cho câu 2?", contentOf(q3));
        assertEquals("INTERMEDIATE", jdbc.queryForObject(
                "SELECT difficulty_level FROM interview_questions WHERE id = ?", String.class, q3.getId()));
        assertEquals(0, countRows(session.getId(), true), "Reserve đã dùng phải bị xóa");
        assertEquals(3, countRows(session.getId(), false));
    }

    @Test
    @DisplayName("L9: câu đang làm dự phòng cho câu khác không được bốc on-demand (tránh lặp câu)")
    void onDemandReplacementSkipsOtherReserves() {
        repository.saveAndFlush(InterviewQuestionBank.builder()
                .externalId("it-query-" + UUID.randomUUID()).question("[IT-QUERY] Câu trung bình duy nhất?")
                .category("ItQueryCategory").targetPositions(RESERVE_POSITION_KEY)
                .targetLevel(TargetLevel.INTERN).difficultyLevel(DifficultyLevel.INTERMEDIATE)
                .questionType("TECHNICAL").build());
        InterviewSession session = newSession();
        InterviewQuestion q1 = sessionQuestion(session, 1, QuestionType.TECHNICAL, "Câu kỹ thuật 1?", DifficultyLevel.BASIC, null);
        InterviewQuestion q2 = sessionQuestion(session, 2, QuestionType.TECHNICAL, "Câu kỹ thuật 2?", DifficultyLevel.BASIC, null);
        InterviewQuestion q3 = sessionQuestion(session, 3, QuestionType.TECHNICAL, "Câu kỹ thuật 3?", DifficultyLevel.BASIC, null);
        sessionQuestion(session, 3, QuestionType.TECHNICAL, "[IT-QUERY] Câu trung bình duy nhất?",
                DifficultyLevel.INTERMEDIATE, q3.getId());
        flushAndClear();

        submit(session, q1, 95f); // q2 không có reserve riêng, câu trung bình duy nhất đang được giữ cho q3
        assertEquals("Câu kỹ thuật 2?", contentOf(q2));

        submit(session, q2, 95f); // đến lượt q3 được dùng đúng reserve của mình
        assertEquals("[IT-QUERY] Câu trung bình duy nhất?", contentOf(q3));
    }

    @Test
    @DisplayName("Câu dự phòng không bị đếm/hiển thị ở phiên, lịch sử ứng viên và trang Admin")
    void reservesHiddenFromSessionHistoryAndAdmin() {
        InterviewSession session = newSession();
        InterviewQuestion q1 = sessionQuestion(session, 1, QuestionType.TECHNICAL, "Câu chính?", DifficultyLevel.BASIC, null);
        sessionQuestion(session, 1, QuestionType.TECHNICAL, "Câu dự phòng ẩn?", DifficultyLevel.INTERMEDIATE, q1.getId());
        flushAndClear();

        assertEquals(1, interviewService.getInterviewSession(session.getCandidateId(), session.getId())
                .getQuestions().size());
        assertEquals(1, interviewService.getCandidateInterviewHistory(session.getCandidateId())
                .get(0).getTotalQuestions());
        assertEquals(1, adminInterviewService.getSessionDetail(session.getId()).getQuestions().size());
        assertEquals(1, adminInterviewService
                .getInterviewSessions(null, null, null, org.springframework.data.domain.PageRequest.of(0, 200))
                .stream().filter(r -> r.getId().equals(session.getId())).findFirst().orElseThrow()
                .getTotalQuestions());
    }

    @Test
    @DisplayName("Cả phiên thật (INTERN, điểm cao): reserve không mất hàng loạt và không câu nào lặp")
    void wholeSession_reservesKeptAndNoDuplicates() {
        for (int attempt = 0; attempt < 5; attempt++) {
            UUID candidateId = UUID.randomUUID();
            jdbc.update("INSERT INTO users(id, email) VALUES (?, ?)", candidateId, candidateId + "@it.local");
            InterviewSessionResponse session = interviewService.startInterview(candidateId, StartInterviewRequest.builder()
                    .position("Mobile Developer").level("INTERN").topic("Kiến thức cốt lõi")
                    .durationMinutes(30).mode(InterviewMode.TEXT_CHAT).build());
            flushAndClear();
            long reservesAtStart = countRows(session.getId(), true);
            long swaps = 0;
            for (InterviewQuestionResponse question : session.getQuestions()) {
                score = 95f;
                long before = countRows(session.getId(), true);
                interviewService.submitAnswer(candidateId, session.getId(), SubmitAnswerRequest.builder()
                        .questionId(question.getId()).answerText("Câu trả lời kiểm thử.").build());
                flushAndClear();
                long used = before - countRows(session.getId(), true);
                assertTrue(used == 0 || used == 1, "Mỗi câu trả lời dùng tối đa 1 reserve, thực tế mất " + used);
                swaps += used;
            }
            assertEquals(reservesAtStart - swaps, countRows(session.getId(), true));
            assertEquals(0L, jdbc.queryForObject("SELECT COUNT(*) - COUNT(DISTINCT content) FROM interview_questions "
                    + "WHERE session_id = ?", Long.class, session.getId()));
        }
    }

    // ===================== Khớp đúng category (L5, L6) =====================

    private InterviewQuestionBank categoryFixture(String text, String category, String tags, DifficultyLevel difficulty) {
        return repository.saveAndFlush(InterviewQuestionBank.builder()
                .externalId("it-query-" + UUID.randomUUID()).question(text).category(category).tags(tags)
                .targetPositions(RESERVE_POSITION_KEY).targetLevel(TargetLevel.INTERN)
                .difficultyLevel(difficulty).questionType("TECHNICAL").build());
    }

    @Test
    @DisplayName("L6: câu thay thế phải đúng category; không khớp chuỗi con, không lấy chủ đề khác")
    void replacement_requiresExactCategory() {
        categoryFixture("[IT-QUERY] Closure trong JavaScript?", "JavaScript", "Java, closure", DifficultyLevel.INTERMEDIATE);
        categoryFixture("[IT-QUERY] Goroutine khác Java thread thế nào?", "Golang", "goroutine", DifficultyLevel.INTERMEDIATE);

        assertNull(bankService.findReplacementQuestion(RESERVE_POSITION, TargetLevel.INTERN,
                List.of(DifficultyLevel.INTERMEDIATE), InterviewModule.FUNDAMENTALS, "Java", "closure, goroutine", Set.of()));
        assertNull(bankService.findReplacementQuestion(RESERVE_POSITION, TargetLevel.INTERN,
                List.of(DifficultyLevel.INTERMEDIATE), null, "", "closure", Set.of()),
                "Không rõ category thì không được lấy chủ đề bất kỳ");

        categoryFixture("[IT-QUERY] JVM là gì?", "Java", "jvm", DifficultyLevel.INTERMEDIATE);
        InterviewQuestionBank found = bankService.findReplacementQuestion(RESERVE_POSITION, TargetLevel.INTERN,
                List.of(DifficultyLevel.INTERMEDIATE), null, " java ", null, Set.of());
        assertNotNull(found, "So khớp category không phân biệt hoa/thường và khoảng trắng đầu cuối");
        assertEquals("Java", found.getCategory());
    }

    @Test
    @DisplayName("L6: trong cùng category, ưu tiên câu khớp nhiều từ khóa hơn")
    void replacement_prefersKeywordWithinCategory() {
        categoryFixture("[IT-QUERY] Java stream?", "Java", "stream", DifficultyLevel.INTERMEDIATE);
        categoryFixture("[IT-QUERY] Java memory?", "Java", "heap, stack, gc", DifficultyLevel.INTERMEDIATE);
        for (int i = 0; i < 20; i++) {
            assertEquals("[IT-QUERY] Java memory?", bankService.findReplacementQuestion(RESERVE_POSITION,
                    TargetLevel.INTERN, List.of(DifficultyLevel.INTERMEDIATE), null, "Java", "heap, gc", Set.of())
                    .getQuestion());
        }
    }

    @Test
    @DisplayName("L6: kỹ năng CV 'Java' không khớp nhầm JavaScript khi chọn câu ban đầu")
    void initialSelection_skillDoesNotMatchSubstring() {
        categoryFixture("[IT-QUERY] Closure trong JavaScript?", "JavaScript", "javascript, closure", DifficultyLevel.BASIC);
        categoryFixture("[IT-QUERY] JVM là gì?", "Java", "jvm", DifficultyLevel.BASIC);
        for (int i = 0; i < 30; i++) {
            List<InterviewQuestionBank> picked = bankService.findQuestionsForSession(
                    RESERVE_POSITION, "INTERN", "xyz", "Java", 1);
            assertEquals("Java", picked.get(0).getCategory());
        }
    }

    @Test
    @DisplayName("L6: không có câu cùng category khó hơn thì giữ nguyên câu hiện tại")
    void submit_keepsQuestionWhenNoSameCategoryReplacement() {
        categoryFixture("[IT-QUERY] Closure trong JavaScript?", "JavaScript", "ItQueryCategory", DifficultyLevel.INTERMEDIATE);
        InterviewSession session = newSession();
        InterviewQuestion q1 = sessionQuestion(session, 1, QuestionType.TECHNICAL, "Câu 1?", DifficultyLevel.BASIC, null);
        InterviewQuestion q2 = sessionQuestion(session, 2, QuestionType.TECHNICAL, "Câu 2?", DifficultyLevel.BASIC, null);
        flushAndClear();

        submit(session, q1, 95f);

        assertEquals("Câu 2?", contentOf(q2));
        assertEquals("ItQueryCategory", jdbc.queryForObject(
                "SELECT category FROM interview_questions WHERE id = ?", String.class, q2.getId()));
    }

    @Test
    @DisplayName("L5: trên dữ liệu thật, nhãn category của câu dự phòng và câu được đổi khớp category trong ngân hàng")
    void wholeSession_categoryLabelsMatchBank() {
        String mismatchSql = "SELECT COUNT(*) FROM interview_questions q "
                + "JOIN interview_question_bank b ON b.question = q.content "
                + "WHERE q.session_id = ? AND LOWER(REGEXP_REPLACE(q.category, ' \\((Cơ bản|Trung bình|Nâng cao)\\)$', '')) "
                + "<> LOWER(b.category)";
        String crossTopicReserveSql = "SELECT COUNT(*) FROM interview_questions r "
                + "JOIN interview_questions p ON p.id = r.parent_question_id "
                + "JOIN interview_question_bank rb ON rb.question = r.content "
                + "WHERE r.session_id = ? AND r.is_reserve AND LOWER(rb.category) <> LOWER(p.category)";
        for (int attempt = 0; attempt < 12; attempt++) {
            UUID candidateId = UUID.randomUUID();
            jdbc.update("INSERT INTO users(id, email) VALUES (?, ?)", candidateId, candidateId + "@it.local");
            InterviewSessionResponse session = interviewService.startInterview(candidateId, StartInterviewRequest.builder()
                    .position("Frontend Developer").level(attempt % 3 == 0 ? "FRESHER" : "INTERN")
                    .topic("Kiến thức cốt lõi").durationMinutes(30).mode(InterviewMode.TEXT_CHAT).build());
            flushAndClear();
            assertEquals(0L, jdbc.queryForObject(crossTopicReserveSql, Long.class, session.getId()),
                    "Câu dự phòng phải cùng category với câu gốc");
            assertEquals(0L, jdbc.queryForObject(mismatchSql, Long.class, session.getId()));
            int index = 0;
            for (InterviewQuestionResponse question : session.getQuestions()) {
                score = (attempt + index++ / 3) % 2 == 0 ? 95f : 40f;
                interviewService.submitAnswer(candidateId, session.getId(), SubmitAnswerRequest.builder()
                        .questionId(question.getId()).answerText("Câu trả lời kiểm thử.").build());
                flushAndClear();
                assertEquals(0L, jdbc.queryForObject(mismatchSql, Long.class, session.getId()));
            }
        }
    }

    // ===================== Kỹ năng CV (L3) =====================

    @Autowired
    private com.devready.resume.repository.CvRepository cvRepository;
    @Autowired
    private com.devready.resume.repository.CvAnalysisRepository cvAnalysisRepository;

    @Test
    @DisplayName("L3: CV có kỹ năng dạng JSON thì câu hỏi từ ngân hàng thuộc đúng các kỹ năng đó")
    void startWithJsonCvSkills_picksMatchingCategories() {
        for (int attempt = 0; attempt < 5; attempt++) {
            UUID candidateId = UUID.randomUUID();
            jdbc.update("INSERT INTO users(id, email) VALUES (?, ?)", candidateId, candidateId + "@it.local");
            candidateRepository.saveAndFlush(Candidate.builder().id(candidateId).build());
            com.devready.resume.entity.Cv cv = cvRepository.saveAndFlush(com.devready.resume.entity.Cv.builder()
                    .candidateId(candidateId).fileName("cv.pdf").fileUrl("it://cv").fileType("application/pdf")
                    .fileSize(1L).isDefault(true).build());
            cvAnalysisRepository.saveAndFlush(com.devready.resume.entity.CvAnalysis.builder()
                    .cv(cv).score(50f).matchedSkills("[\"Golang\",\"GraphQL\"]").build());
            flushAndClear();

            InterviewSessionResponse session = interviewService.startInterview(candidateId, StartInterviewRequest.builder()
                    .cvId(cv.getId()).position("Backend Developer").level("FRESHER").topic("Kiến thức cốt lõi")
                    .durationMinutes(30).mode(InterviewMode.TEXT_CHAT).build());
            flushAndClear();

            List<String> categories = jdbc.queryForList("SELECT DISTINCT b.category FROM interview_questions q "
                    + "JOIN interview_question_bank b ON b.question = q.content "
                    + "WHERE q.session_id = ? AND NOT q.is_reserve", String.class, session.getId());
            assertFalse(categories.isEmpty());
            assertTrue(List.of("Golang", "GraphQL").containsAll(categories), categories.toString());
        }
    }

    /** Mô phỏng ranh giới giữa các request: ghi xuống DB (lộ lỗi SQL/ràng buộc) rồi xóa persistence context. */
    private void flushAndClear() {
        entityManager.flush();
        entityManager.clear();
    }
}
