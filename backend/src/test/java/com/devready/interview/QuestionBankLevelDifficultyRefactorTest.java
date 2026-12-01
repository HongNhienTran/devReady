package com.devready.interview;

import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.service.impl.AdminQuestionBankServiceImpl;
import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.service.AiService;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.common.exception.BusinessException;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.entity.InterviewAnswer;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewMode;
import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.enums.QuestionType;
import com.devready.interview.repository.InterviewAnswerRepository;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.interview.service.*;
import com.devready.interview.service.impl.ContextualTransitionServiceImpl;
import com.devready.interview.service.impl.InterviewQuestionBankServiceImpl;
import com.devready.interview.service.impl.InterviewServiceImpl;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.devready.resume.service.ResumeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.text.Normalizer;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuestionBankLevelDifficultyRefactorTest {

    @Mock
    private CandidateRepository candidateRepository;
    @Mock
    private InterviewSessionRepository sessionRepository;
    @Mock
    private InterviewQuestionRepository questionRepository;
    @Mock
    private InterviewAnswerRepository answerRepository;
    @Mock
    private InterviewReportRepository reportRepository;
    @Mock
    private InterviewQuestionBankRepository questionBankRepository;
    @Mock
    private InterviewQuestionBankService questionBankService;
    @Mock
    private CvAnalysisRepository cvAnalysisRepository;
    @Mock
    private CvDataRepository cvDataRepository;
    @Mock
    private ResumeService resumeService;
    @Mock
    private InterviewAiEngine aiEngine;
    @Spy
    private InterviewStateMachine stateMachine = new InterviewStateMachine();
    @Mock
    private InterviewStreamingService streamingService;
    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();
    @Spy
    private InterviewQuestionPlanner questionPlanner = new InterviewQuestionPlanner(new PositionCompetencyRegistry());
    @Spy
    private QuestionDeduplicator questionDeduplicator = new QuestionDeduplicator();
    @Mock
    private TextToSpeechService ttsService;
    @Spy
    private ContextualTransitionService transitionService = new ContextualTransitionServiceImpl();
    @Mock
    private AiService aiService;
    @Mock
    private EntityManager entityManager;

    @InjectMocks
    private InterviewServiceImpl interviewService;

    @Test
    @DisplayName("Enum strict vs legacy: tách biệt nghiêm ngặt CRUD nhưng vẫn chuyển đổi chuẩn dữ liệu cũ (NFC & NFD)")
    void testEnumStrictAndLegacyResolution() {
        assertEquals(TargetLevel.INTERN, TargetLevel.fromStrict("intern"));
        assertEquals(TargetLevel.FRESHER, TargetLevel.fromStrict("FRESHER"));
        assertNull(TargetLevel.fromStrict("BASIC"));
        assertNull(TargetLevel.fromStrict("ADVANCED"));
        assertNull(TargetLevel.fromStrict("JUNIOR"));

        assertEquals(DifficultyLevel.BASIC, DifficultyLevel.fromStrict("basic"));
        assertEquals(DifficultyLevel.INTERMEDIATE, DifficultyLevel.fromStrict("INTERMEDIATE"));
        assertEquals(DifficultyLevel.ADVANCED, DifficultyLevel.fromStrict("ADVANCED"));
        assertNull(DifficultyLevel.fromStrict("INTERN"));
        assertNull(DifficultyLevel.fromStrict("FRESHER"));
        assertNull(DifficultyLevel.fromStrictOrLabel("INTERN"));
        assertEquals(DifficultyLevel.ADVANCED, DifficultyLevel.fromStrictOrLabel("Nâng cao"));

        // Kiểm tra tương thích dữ liệu cũ kể cả dạng Unicode tổ hợp NFD
        String nfdCoBan = Normalizer.normalize("Cơ bản", Normalizer.Form.NFD);
        String nfdTrungBinh = Normalizer.normalize("Trung bình", Normalizer.Form.NFD);
        String nfdNangCao = Normalizer.normalize("Nâng cao", Normalizer.Form.NFD);

        assertEquals(TargetLevel.INTERN, TargetLevel.resolveLegacy(nfdCoBan));
        assertEquals(DifficultyLevel.BASIC, DifficultyLevel.resolveLegacy(nfdCoBan));

        assertEquals(TargetLevel.FRESHER, TargetLevel.resolveLegacy(nfdTrungBinh));
        assertEquals(DifficultyLevel.INTERMEDIATE, DifficultyLevel.resolveLegacy(nfdTrungBinh));

        assertEquals(TargetLevel.FRESHER, TargetLevel.resolveLegacy(nfdNangCao));
        assertEquals(DifficultyLevel.ADVANCED, DifficultyLevel.resolveLegacy(nfdNangCao));
    }

    @Test
    @DisplayName("findReplacementQuestion: ưu tiên đúng chủ đề ở mức INTERMEDIATE trước khi bốc câu ADVANCED khác chủ đề")
    void testFindReplacementQuestion_PreservesTopicBeforeWildcard() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());

        InterviewQuestionBank sameCategoryIntermediate = InterviewQuestionBank.builder()
                .id(UUID.randomUUID())
                .question("Giải thích cơ chế Auto-Configuration trong Spring Boot?")
                .category("Spring Boot")
                .targetLevel(TargetLevel.FRESHER)
                .difficultyLevel(DifficultyLevel.INTERMEDIATE)
                .build();

        when(questionBankRepository.findByPositionLevelDifficultyAndCategory(
                eq("BACKEND_DEVELOPER"), eq(TargetLevel.FRESHER),
                eq(List.of(DifficultyLevel.ADVANCED)), eq("Spring Boot")))
                .thenReturn(Collections.emptyList());
        when(questionBankRepository.findByPositionLevelDifficultyAndCategory(
                eq("BACKEND_DEVELOPER"), eq(TargetLevel.FRESHER),
                eq(List.of(DifficultyLevel.INTERMEDIATE)), eq("Spring Boot")))
                .thenReturn(List.of(sameCategoryIntermediate));

        InterviewQuestionBank chosen = bankService.findReplacementQuestion(
                "Backend Developer",
                TargetLevel.FRESHER,
                DifficultyLevel.ADVANCED,
                "Spring Boot",
                "IoC, Bean",
                Set.of()
        );

        assertNotNull(chosen);
        assertEquals("Spring Boot", chosen.getCategory());
        assertEquals(DifficultyLevel.INTERMEDIATE, chosen.getDifficultyLevel());
        verify(questionBankRepository, never()).findByPositionLevelDifficultyAndCategory(
                anyString(), any(), anyCollection(), eq("IoC"));
    }

    @Test
    @DisplayName("findReplacementQuestion: phiên INTERN nâng độ khó tuyệt đối không truy vấn mức ADVANCED")
    void testFindReplacementQuestion_InternNeverQueriesAdvanced() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());

        when(questionBankRepository.findByPositionLevelDifficultyAndCategory(
                anyString(), any(), anyCollection(), any()))
                .thenReturn(Collections.emptyList());

        bankService.findReplacementQuestion(
                "Backend Developer",
                TargetLevel.INTERN,
                DifficultyLevel.INTERMEDIATE,
                "Java",
                "OOP",
                Set.of()
        );

        verify(questionBankRepository, never()).findByPositionLevelDifficultyAndCategory(
                anyString(), any(), eq(List.of(DifficultyLevel.ADVANCED)), any());
    }

    // ===================== Helpers cho test chọn câu từ Ngân hàng =====================

    private static InterviewQuestionBank bq(String question, String category, TargetLevel level, DifficultyLevel diff) {
        return InterviewQuestionBank.builder()
                .id(UUID.randomUUID())
                .question(question)
                .category(category)
                .tags(category)
                .targetLevel(level)
                .difficultyLevel(diff)
                .questionType("TECHNICAL")
                .answerDetail("Đáp án " + question)
                .build();
    }

    /** Giả lập repository: lọc fixture đúng như câu JPQL (cấp bậc, tập độ khó, keyword tùy chọn). */
    private void stubBankRepository(List<InterviewQuestionBank> fixture) {
        lenient().when(questionBankRepository.findByPositionLevelDifficultyAndKeyword(any(), any(), anyCollection(), any()))
                .thenAnswer(inv -> {
                    TargetLevel lvl = inv.getArgument(1);
                    Collection<DifficultyLevel> diffs = inv.getArgument(2);
                    String kw = inv.getArgument(3);
                    return fixture.stream()
                            .filter(q -> q.getTargetLevel() == lvl && diffs.contains(q.getDifficultyLevel()))
                            .filter(q -> kw == null || (q.getCategory() + " " + q.getTags() + " " + q.getQuestion())
                                    .toLowerCase().contains(kw.toLowerCase()))
                            .toList();
                });
    }

    /** Giả lập truy vấn đúng category. */
    private void stubCategoryRepository(List<InterviewQuestionBank> fixture) {
        lenient().when(questionBankRepository.findByPositionLevelDifficultyAndCategory(any(), any(), anyCollection(), any()))
                .thenAnswer(inv -> {
                    TargetLevel lvl = inv.getArgument(1);
                    Collection<DifficultyLevel> diffs = inv.getArgument(2);
                    String category = inv.getArgument(3);
                    return fixture.stream()
                            .filter(q -> q.getTargetLevel() == lvl && diffs.contains(q.getDifficultyLevel()))
                            .filter(q -> q.getCategory().equalsIgnoreCase(category))
                            .toList();
                });
    }

    @Test
    @DisplayName("Chọn câu cho phiên INTERN: không bao giờ nhận ADVANCED hay câu FRESHER, kể cả khi ngân hàng thiếu câu")
    void testFindQuestionsForSession_InternNeverGetsAdvancedOrOtherLevel() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());
        stubBankRepository(List.of(
                bq("Java là gì?", "Java", TargetLevel.INTERN, DifficultyLevel.BASIC),
                bq("OOP gồm những tính chất nào?", "Java", TargetLevel.INTERN, DifficultyLevel.BASIC),
                bq("Collections trong Java?", "Java", TargetLevel.INTERN, DifficultyLevel.INTERMEDIATE),
                // Dữ liệu bất thường: INTERN gắn ADVANCED vẫn không được chọn
                bq("JVM JIT tối ưu như thế nào?", "Java", TargetLevel.INTERN, DifficultyLevel.ADVANCED),
                bq("G1 GC tuning?", "Java", TargetLevel.FRESHER, DifficultyLevel.ADVANCED),
                bq("Java Stream API?", "Java", TargetLevel.FRESHER, DifficultyLevel.BASIC)
        ));

        // limit 40 > số câu INTERN hợp lệ: trước đây sẽ rơi vào fallback lấy câu sai cấp bậc
        List<InterviewQuestionBank> result =
                bankService.findQuestionsForSession("Backend Developer", "Intern", null, "Java", 40);

        assertEquals(3, result.size(), "Chỉ có 3 câu INTERN hợp lệ (BASIC/INTERMEDIATE)");
        for (InterviewQuestionBank q : result) {
            assertEquals(TargetLevel.INTERN, q.getTargetLevel());
            assertNotEquals(DifficultyLevel.ADVANCED, q.getDifficultyLevel());
        }
        verify(questionBankRepository, never()).findByPositionLevelDifficultyAndKeyword(
                any(), eq(TargetLevel.FRESHER), anyCollection(), any());
        verify(questionBankRepository, never()).findByPositionLevelDifficultyAndKeyword(
                any(), any(), argThat(c -> c.contains(DifficultyLevel.ADVANCED)), any());
    }

    @Test
    @DisplayName("Chọn câu cho phiên FRESHER: nhận được cả 3 mức nhưng ADVANCED luôn xếp sau, không lấy câu INTERN")
    void testFindQuestionsForSession_FresherGetsAllDifficultiesInTierOrder() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());
        stubBankRepository(List.of(
                bq("Spring Boot là gì?", "Spring Boot", TargetLevel.FRESHER, DifficultyLevel.BASIC),
                bq("Bean scope trong Spring?", "Spring Boot", TargetLevel.FRESHER, DifficultyLevel.INTERMEDIATE),
                bq("Spring transaction propagation nâng cao?", "Spring Boot", TargetLevel.FRESHER, DifficultyLevel.ADVANCED),
                bq("HTML là gì?", "HTML", TargetLevel.INTERN, DifficultyLevel.BASIC)
        ));

        List<InterviewQuestionBank> result =
                bankService.findQuestionsForSession("Backend Developer", "Fresher", null, "Spring Boot", 40);

        assertEquals(3, result.size());
        assertTrue(result.stream().allMatch(q -> q.getTargetLevel() == TargetLevel.FRESHER));
        assertEquals(Set.of(DifficultyLevel.BASIC, DifficultyLevel.INTERMEDIATE, DifficultyLevel.ADVANCED),
                result.stream().map(InterviewQuestionBank::getDifficultyLevel).collect(java.util.stream.Collectors.toSet()));
        assertEquals(DifficultyLevel.ADVANCED, result.get(result.size() - 1).getDifficultyLevel());
    }

    @Test
    @DisplayName("RAG re-rank chỉ trong từng tầng: câu ADVANCED rất khớp CV vẫn không vượt lên trước câu tầng chính")
    void testFindQuestionsForSession_RagDoesNotBreakTierOrder() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());
        stubBankRepository(List.of(
                bq("HTML semantic tag là gì?", "HTML", TargetLevel.FRESHER, DifficultyLevel.BASIC),
                bq("CSS specificity tính thế nào?", "CSS", TargetLevel.FRESHER, DifficultyLevel.INTERMEDIATE),
                bq("Kafka consumer group rebalancing Kafka partition Kafka offset?", "Kafka",
                        TargetLevel.FRESHER, DifficultyLevel.ADVANCED)
        ));

        // Kỹ năng CV chỉ có Kafka: câu ADVANCED có độ tương đồng cao nhất nhưng thuộc tầng mở rộng
        List<InterviewQuestionBank> result =
                bankService.findQuestionsForSession("Backend Developer", "Fresher", null, "Kafka", 10);

        assertEquals(3, result.size());
        assertNotEquals(DifficultyLevel.ADVANCED, result.get(0).getDifficultyLevel());
        assertNotEquals(DifficultyLevel.ADVANCED, result.get(1).getDifficultyLevel());
        assertEquals(DifficultyLevel.ADVANCED, result.get(2).getDifficultyLevel());
    }

    @Test
    @DisplayName("findReplacementQuestion: INTERN xin ADVANCED bị loại, không fallback sang câu FRESHER -> trả null")
    void testFindReplacementQuestion_NoFallbackToOtherTargetLevel() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());
        stubCategoryRepository(List.of(
                bq("Java Memory Model?", "Java", TargetLevel.FRESHER, DifficultyLevel.INTERMEDIATE),
                bq("JVM JIT?", "Java", TargetLevel.FRESHER, DifficultyLevel.ADVANCED)
        ));

        InterviewQuestionBank chosen = bankService.findReplacementQuestion(
                "Backend Developer", TargetLevel.INTERN,
                List.of(DifficultyLevel.ADVANCED, DifficultyLevel.INTERMEDIATE), InterviewModule.FUNDAMENTALS,
                "Java", "JVM", Set.of());

        assertNull(chosen, "Ngân hàng không có câu INTERN phù hợp thì phải trả null, không lấy câu FRESHER");
        // Wrapper cũ cũng không fallback sang cấp bậc khác
        assertNull(bankService.findReplacementQuestion("Backend Developer", TargetLevel.INTERN,
                DifficultyLevel.INTERMEDIATE, "Java", "JVM", Set.of()));
        verify(questionBankRepository, never()).findByPositionLevelDifficultyAndCategory(
                any(), eq(TargetLevel.FRESHER), anyCollection(), any());
        verify(questionBankRepository, never()).findByPositionLevelDifficultyAndCategory(
                any(), any(), argThat(c -> c.contains(DifficultyLevel.ADVANCED)), any());
    }

    @Test
    @DisplayName("findReplacementQuestion: FRESHER nâng từ BASIC được nhận ADVANCED hoặc INTERMEDIATE theo thứ tự ưu tiên")
    void testFindReplacementQuestion_FresherUpgradeChain() {
        InterviewQuestionBankServiceImpl bankService =
                new InterviewQuestionBankServiceImpl(questionBankRepository, new ObjectMapper());
        stubCategoryRepository(List.of(
                bq("Spring Bean scope?", "Spring Boot", TargetLevel.FRESHER, DifficultyLevel.INTERMEDIATE)
        ));

        InterviewQuestionBank chosen = bankService.findReplacementQuestion(
                "Backend Developer", TargetLevel.FRESHER,
                List.of(DifficultyLevel.ADVANCED, DifficultyLevel.INTERMEDIATE), null,
                "Spring Boot", "Bean", Set.of());

        assertNotNull(chosen);
        assertEquals(DifficultyLevel.INTERMEDIATE, chosen.getDifficultyLevel());
        assertEquals(TargetLevel.FRESHER, chosen.getTargetLevel());
    }

    // ===================== Helpers cho test nâng/hạ độ khó trong submitAnswer =====================

    private InterviewSession newSession(UUID sessionId, UUID candidateId, String level) {
        return InterviewSession.builder()
                .id(sessionId)
                .candidateId(candidateId)
                .position("Backend Developer")
                .level(level)
                .mode(InterviewMode.TEXT_CHAT)
                .status(InterviewStatus.IN_PROGRESS)
                .currentStage(InterviewStage.TECHNICAL_CORE)
                .currentQuestionIndex(0)
                .questions(new ArrayList<>())
                .build();
    }

    private InterviewQuestion techQuestion(InterviewSession s, int order, String content, DifficultyLevel diff) {
        return InterviewQuestion.builder()
                .id(UUID.randomUUID()).session(s).content(content)
                .questionType(QuestionType.TECHNICAL).module("FUNDAMENTALS")
                .category("Spring Boot").expectedKeywords("Bean, Context")
                .difficultyLevel(diff).orderIndex(order).build();
    }

    /** Stub chung cho luồng submitAnswer với 2 câu kỹ thuật; ứng viên trả lời q1 đạt {@code score}. */
    private void stubSubmitFlow(InterviewSession s, UUID candidateId, InterviewQuestion q1, InterviewQuestion q2,
            float score) {
        lenient().when(sessionRepository.findByIdAndCandidateId(s.getId(), candidateId)).thenReturn(Optional.of(s));
        lenient().when(questionRepository.findById(q1.getId())).thenReturn(Optional.of(q1));
        lenient().when(answerRepository.findByQuestionId(any())).thenReturn(Optional.empty());
        lenient().when(answerRepository.save(any(InterviewAnswer.class))).thenAnswer(inv -> {
            InterviewAnswer a = inv.getArgument(0);
            a.setId(UUID.randomUUID());
            return a;
        });
        lenient().when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(s.getId())).thenReturn(List.of(q1, q2));
        lenient().when(questionRepository.save(any(InterviewQuestion.class))).thenAnswer(inv -> inv.getArgument(0));
        lenient().when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(inv -> inv.getArgument(0));
        lenient().when(aiEngine.evaluateAnswer(any(), any(), any(), any(), anyBoolean(), any(), any(), any()))
                .thenReturn(AnswerEvaluationResult.builder()
                        .score(score).feedback("Nhận xét").suggestedAnswer("Đáp án").hasFollowUp(true)
                        .followUpQuestion("Câu follow-up do AI sinh?").build());
    }

    private SubmitAnswerRequest answerFor(InterviewQuestion q) {
        return SubmitAnswerRequest.builder()
                .questionId(q.getId())
                .answerText("Câu trả lời của ứng viên về Spring Boot và kiến trúc ứng dụng.")
                .durationSeconds(40)
                .build();
    }

    private void verifyNoAdaptedEvent(UUID sessionId) {
        verify(streamingService, never()).sendEvent(eq(sessionId), eq("QUESTION_ADAPTED"), any());
    }

    @Test
    @DisplayName("Hạ độ khó <70đ: câu ADVANCED hạ đúng một bậc về INTERMEDIATE dựa trên difficultyLevel (không đọc category)")
    void testSubmitAnswer_DowngradeOneLevelUsingDifficultyField() {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = newSession(UUID.randomUUID(), candidateId, "Fresher");
        InterviewQuestion q1 = techQuestion(s, 1, "Câu kỹ thuật 1", DifficultyLevel.BASIC);
        // Category KHÔNG có hậu tố độ khó: trước đây sẽ không được hạ
        InterviewQuestion q2 = techQuestion(s, 2, "Câu Nâng cao ban đầu", DifficultyLevel.ADVANCED);
        stubSubmitFlow(s, candidateId, q1, q2, 55.0f);

        InterviewQuestionBank intermediate = bq("Bean lifecycle trong Spring?", "Spring Boot",
                TargetLevel.FRESHER, DifficultyLevel.INTERMEDIATE);
        when(questionBankService.findReplacementQuestion(
                eq("Backend Developer"), eq(TargetLevel.FRESHER), eq(List.of(DifficultyLevel.INTERMEDIATE)),
                eq(InterviewModule.FUNDAMENTALS), eq("Spring Boot"), eq("Bean, Context"), anySet()))
                .thenReturn(intermediate);

        interviewService.submitAnswer(candidateId, s.getId(), answerFor(q1));

        assertEquals(DifficultyLevel.INTERMEDIATE, q2.getDifficultyLevel());
        assertEquals("Bean lifecycle trong Spring?", q2.getContent());
        assertEquals("Spring Boot (Trung bình)", q2.getCategory());
        verify(questionBankService, never()).findReplacementQuestion(
                any(), any(), eq(List.of(DifficultyLevel.BASIC)), any(), any(), any(), anySet());
    }

    @Test
    @DisplayName("Hạ độ khó <70đ: câu đã ở BASIC thì giữ nguyên, không truy vấn thay thế")
    void testSubmitAnswer_NoDowngradeBelowBasic() {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = newSession(UUID.randomUUID(), candidateId, "Fresher");
        InterviewQuestion q1 = techQuestion(s, 1, "Câu kỹ thuật 1", DifficultyLevel.BASIC);
        InterviewQuestion q2 = techQuestion(s, 2, "Câu cơ bản giữ nguyên", DifficultyLevel.BASIC);
        stubSubmitFlow(s, candidateId, q1, q2, 40.0f);

        interviewService.submitAnswer(candidateId, s.getId(), answerFor(q1));

        assertEquals("Câu cơ bản giữ nguyên", q2.getContent());
        assertEquals(DifficultyLevel.BASIC, q2.getDifficultyLevel());
        verify(questionBankService, never()).findReplacementQuestion(
                any(), any(), anyList(), any(), any(), any(), anySet());
        verify(questionRepository, never()).save(q2);
    }

    @Test
    @DisplayName("Nâng độ khó >=85đ: reserve không khó hơn bị bỏ qua, không có câu phù hợp thì giữ nguyên & không báo nâng")
    void testSubmitAnswer_UpgradeKeepsQuestionWhenNoHarderReplacement() {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = newSession(UUID.randomUUID(), candidateId, "Fresher");
        InterviewQuestion q1 = techQuestion(s, 1, "Câu kỹ thuật 1", DifficultyLevel.BASIC);
        InterviewQuestion q2 = techQuestion(s, 2, "Câu Trung bình hiện tại", DifficultyLevel.INTERMEDIATE);
        stubSubmitFlow(s, candidateId, q1, q2, 92.0f);

        // Reserve cùng độ khó (INTERMEDIATE) với câu hiện tại -> không được dùng để "nâng"
        InterviewQuestion sameLevelReserve = InterviewQuestion.builder()
                .id(UUID.randomUUID()).session(s).content("Reserve cùng độ khó")
                .questionType(QuestionType.TECHNICAL).category("Spring Boot (Trung bình)")
                .difficultyLevel(DifficultyLevel.INTERMEDIATE).orderIndex(2)
                .isReserve(true).parentQuestionId(q2.getId()).build();
        when(questionRepository.findReserveBySessionIdAndCategory(eq(s.getId()), any()))
                .thenReturn(List.of(sameLevelReserve));
        // On-demand chỉ được hỏi các mức khó hơn INTERMEDIATE; ngân hàng không có -> null
        when(questionBankService.findReplacementQuestion(
                any(), eq(TargetLevel.FRESHER), eq(List.of(DifficultyLevel.ADVANCED)), any(), any(), any(), anySet()))
                .thenReturn(null);

        interviewService.submitAnswer(candidateId, s.getId(), answerFor(q1));

        assertEquals("Câu Trung bình hiện tại", q2.getContent());
        assertEquals(DifficultyLevel.INTERMEDIATE, q2.getDifficultyLevel());
        verify(questionRepository, never()).delete(sameLevelReserve);
        verify(questionRepository, never()).save(q2);
        verifyNoAdaptedEvent(s.getId());
    }

    @Test
    @DisplayName("Nâng độ khó >=85đ: câu on-demand trả về không khó hơn (cùng mức) thì bị từ chối")
    void testSubmitAnswer_UpgradeRejectsNotHarderOnDemand() {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = newSession(UUID.randomUUID(), candidateId, "Fresher");
        InterviewQuestion q1 = techQuestion(s, 1, "Câu kỹ thuật 1", DifficultyLevel.BASIC);
        InterviewQuestion q2 = techQuestion(s, 2, "Câu Trung bình hiện tại", DifficultyLevel.INTERMEDIATE);
        stubSubmitFlow(s, candidateId, q1, q2, 90.0f);
        when(questionRepository.findReserveBySessionIdAndCategory(eq(s.getId()), any())).thenReturn(List.of());
        when(questionBankService.findReplacementQuestion(
                any(), any(), anyList(), any(), any(), any(), anySet()))
                .thenReturn(bq("Câu cùng mức", "Spring Boot", TargetLevel.FRESHER, DifficultyLevel.INTERMEDIATE));

        interviewService.submitAnswer(candidateId, s.getId(), answerFor(q1));

        assertEquals("Câu Trung bình hiện tại", q2.getContent());
        verify(questionRepository, never()).save(q2);
        verifyNoAdaptedEvent(s.getId());
    }

    @Test
    @DisplayName("Nâng độ khó >=85đ: on-demand trả câu khó hơn thì thay câu, cập nhật difficultyLevel & báo đúng mức")
    void testSubmitAnswer_UpgradeAppliesHarderReplacement() {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = newSession(UUID.randomUUID(), candidateId, "Fresher");
        InterviewQuestion q1 = techQuestion(s, 1, "Câu kỹ thuật 1", DifficultyLevel.BASIC);
        InterviewQuestion q2 = techQuestion(s, 2, "Câu cơ bản hiện tại", DifficultyLevel.BASIC);
        stubSubmitFlow(s, candidateId, q1, q2, 88.0f);
        when(questionRepository.findReserveBySessionIdAndCategory(eq(s.getId()), any())).thenReturn(List.of());
        when(questionBankService.findReplacementQuestion(
                eq("Backend Developer"), eq(TargetLevel.FRESHER),
                eq(List.of(DifficultyLevel.ADVANCED, DifficultyLevel.INTERMEDIATE)),
                eq(InterviewModule.FUNDAMENTALS), eq("Spring Boot"), eq("Bean, Context"), anySet()))
                .thenReturn(bq("Spring transaction propagation?", "Spring Boot",
                        TargetLevel.FRESHER, DifficultyLevel.ADVANCED));

        interviewService.submitAnswer(candidateId, s.getId(), answerFor(q1));

        assertEquals("Spring transaction propagation?", q2.getContent());
        assertEquals(DifficultyLevel.ADVANCED, q2.getDifficultyLevel());
        assertEquals("Spring Boot (Nâng cao)", q2.getCategory());
        verify(streamingService).sendEvent(eq(s.getId()), eq("QUESTION_ADAPTED"),
                argThat(m -> "NÂNG CAO".equals(((Map<?, ?>) m).get("level"))));
    }

    @Test
    @DisplayName("Nâng độ khó >=85đ: INTERN đang ở INTERMEDIATE (trần) thì giữ nguyên, không bao giờ xin ADVANCED")
    void testSubmitAnswer_InternAtCapNeverUpgradesToAdvanced() {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = newSession(UUID.randomUUID(), candidateId, "Intern");
        InterviewQuestion q1 = techQuestion(s, 1, "Câu kỹ thuật 1", DifficultyLevel.BASIC);
        InterviewQuestion q2 = techQuestion(s, 2, "Câu Trung bình của Intern", DifficultyLevel.INTERMEDIATE);
        stubSubmitFlow(s, candidateId, q1, q2, 95.0f);

        interviewService.submitAnswer(candidateId, s.getId(), answerFor(q1));

        assertEquals("Câu Trung bình của Intern", q2.getContent());
        assertEquals(DifficultyLevel.INTERMEDIATE, q2.getDifficultyLevel());
        verify(questionBankService, never()).findReplacementQuestion(
                any(), any(), anyList(), any(), any(), any(), anySet());
        verify(questionRepository, never()).findReserveBySessionIdAndCategory(any(), any());
        verifyNoAdaptedEvent(s.getId());
    }

    @Test
    @DisplayName("AdminQuestionBankService: từ chối giá trị chéo ở CRUD & không ghi đè mất ADVANCED khi import trùng lặp")
    void testAdminCrudStrictValidationAndBatchOverwritePreservation() {
        AdminQuestionBankServiceImpl adminService =
                new AdminQuestionBankServiceImpl(questionBankRepository, entityManager);

        AdminQuestionBankRequest badTarget = AdminQuestionBankRequest.builder()
                .question("Câu hỏi test?")
                .category("Java Core")
                .targetLevel("BASIC")
                .difficultyLevel("BASIC")
                .build();
        assertThrows(BusinessException.class, () -> adminService.createQuestion(badTarget));

        AdminQuestionBankRequest badDifficulty = AdminQuestionBankRequest.builder()
                .question("Câu hỏi test?")
                .category("Java Core")
                .targetLevel("INTERN")
                .difficultyLevel("INTERN")
                .build();
        assertThrows(BusinessException.class, () -> adminService.createQuestion(badDifficulty));

        InterviewQuestionBank existing = InterviewQuestionBank.builder()
                .id(UUID.randomUUID())
                .externalId("q-1")
                .question("Giải thích Garbage Collector G1?")
                .category("Java Core")
                .targetLevel(TargetLevel.FRESHER)
                .difficultyLevel(DifficultyLevel.ADVANCED)
                .build();

        when(questionBankRepository.findAllIdAndQuestion())
                .thenReturn(List.<Object[]>of(new Object[]{existing.getId(), existing.getQuestion()}));

        // Import Excel 11 cột: để trống difficultyLevel hoặc nhập giá trị cấp bậc vào difficultyLevel đều là dòng lỗi,
        // kể cả khi bật ghi đè -> câu ADVANCED đã có không bị cập nhật
        AdminQuestionBankRequest partialOverwrite = AdminQuestionBankRequest.builder()
                .rowNumber(2)
                .question("Giải thích Garbage Collector G1?")
                .category("Java Core")
                .targetPositions("BACKEND_DEVELOPER")
                .questionType("TECHNICAL")
                .targetLevel("FRESHER")
                .difficultyLevel("")
                .build();
        AdminQuestionBankRequest invalidDifficultyRow = AdminQuestionBankRequest.builder()
                .rowNumber(3)
                .question("Câu hỏi có difficulty sai?")
                .category("Java Core")
                .targetPositions("BACKEND_DEVELOPER")
                .questionType("TECHNICAL")
                .targetLevel("INTERN")
                .difficultyLevel("INTERN")
                .build();

        AdminQuestionBankBatchImportResponse res = adminService.importQuestionsBatch(
                AdminQuestionBankBatchImportRequest.builder()
                        .overwriteDuplicates(true)
                        .headers(List.of("position", "category", "targetLevel", "difficultyLevel", "questionType",
                                "module_hint", "content", "sampleAnswer", "expectedKeywords", "codeSnippet", "source"))
                        .questions(List.of(partialOverwrite, invalidDifficultyRow))
                        .build()
        );

        assertEquals(2, res.getTotalReceived());
        assertEquals(0, res.getUpdatedCount());
        assertEquals(2, res.getFailedCount());
        assertEquals(DifficultyLevel.ADVANCED, existing.getDifficultyLevel(),
                "Không được ghi đè mất mức ADVANCED khi file để trống difficultyLevel");
        verify(questionBankRepository, never()).saveAll(anyList());
    }
}
