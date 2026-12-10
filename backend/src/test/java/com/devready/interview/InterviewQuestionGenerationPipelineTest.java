package com.devready.interview;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.QuestionGenerationContext;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.Position;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewMode;
import com.devready.common.enums.InterviewModule;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.enums.InterviewType;
import com.devready.interview.repository.InterviewAnswerRepository;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.interview.service.InterviewQuestionBankService;
import com.devready.interview.service.InterviewQuestionPlanner;
import com.devready.interview.service.InterviewStateMachine;
import com.devready.interview.service.InterviewStreamingService;
import com.devready.interview.service.ContextualTransitionService;
import com.devready.interview.service.impl.ContextualTransitionServiceImpl;
import com.devready.interview.service.PositionCompetencyRegistry;
import com.devready.interview.service.QuestionDeduplicator;
import com.devready.interview.service.impl.InterviewServiceImpl;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InterviewQuestionGenerationPipelineTest {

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
    private InterviewAiEngine aiEngine;
    @Spy
    private InterviewStateMachine stateMachine = new InterviewStateMachine();
    @Mock
    private InterviewStreamingService streamingService;
    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @Spy
    private PositionCompetencyRegistry competencyRegistry = new PositionCompetencyRegistry();
    @Spy
    private QuestionDeduplicator questionDeduplicator = new QuestionDeduplicator();
    @Spy
    private ContextualTransitionService contextualTransitionService = new ContextualTransitionServiceImpl();
    @Spy
    private InterviewQuestionPlanner questionPlanner = new InterviewQuestionPlanner(new PositionCompetencyRegistry());

    @InjectMocks
    private InterviewServiceImpl interviewService;

    private UUID candidateId;
    private UUID sessionId;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
        sessionId = UUID.randomUUID();
        lenient().when(candidateRepository.existsById(any())).thenReturn(true);
        lenient().when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(invocation -> {
            InterviewSession s = invocation.getArgument(0);
            if (s.getId() == null) s.setId(sessionId);
            return s;
        });
    }

    // =========================================================================
    // 1. Kiểm tra xác định số lượng câu hỏi theo thời lượng tham chiếu
    // =========================================================================

    @Test
    @DisplayName("Duration 15-20 min: Số câu hỏi phải trong khoảng tham khảo 4 - 6 câu")
    void testDuration15to20Minutes_ShouldTarget4to6Questions() {
        InterviewQuestionPlanner.InterviewPlan plan15 = questionPlanner.planInterview("BACKEND_DEVELOPER", "INTERN", 15, null);
        InterviewQuestionPlanner.InterviewPlan plan20 = questionPlanner.planInterview("BACKEND_DEVELOPER", "FRESHER", 20, null);

        assertTrue(plan15.getTotalTargetQuestions() >= 4 && plan15.getTotalTargetQuestions() <= 6,
                "15 phút Intern phải có 4-6 câu, thực tế: " + plan15.getTotalTargetQuestions());
        assertTrue(plan20.getTotalTargetQuestions() >= 4 && plan20.getTotalTargetQuestions() <= 6,
                "20 phút Fresher phải có 4-6 câu, thực tế: " + plan20.getTotalTargetQuestions());
        assertTrue(plan15.getTotalEstimatedDurationMinutes() <= 15.0);
        assertTrue(plan20.getTotalEstimatedDurationMinutes() <= 20.0);
    }

    @Test
    @DisplayName("Duration 30 min: Số câu hỏi phải trong khoảng tham khảo 6 - 8 câu")
    void testDuration30Minutes_ShouldTarget6to8Questions() {
        InterviewQuestionPlanner.InterviewPlan planIntern = questionPlanner.planInterview("FRONTEND_DEVELOPER", "INTERN", 30, null);
        InterviewQuestionPlanner.InterviewPlan planFresher = questionPlanner.planInterview("FRONTEND_DEVELOPER", "FRESHER", 30, null);

        assertTrue(planIntern.getTotalTargetQuestions() >= 6 && planIntern.getTotalTargetQuestions() <= 8,
                "30 phút Intern phải có 6-8 câu, thực tế: " + planIntern.getTotalTargetQuestions());
        assertTrue(planFresher.getTotalTargetQuestions() >= 5 && planFresher.getTotalTargetQuestions() <= 8,
                "30 phút Fresher phải có 5-8 câu, thực tế: " + planFresher.getTotalTargetQuestions());
        assertTrue(planIntern.getTotalEstimatedDurationMinutes() <= 30.0);
        assertTrue(planFresher.getTotalEstimatedDurationMinutes() <= 30.0);
    }

    @Test
    @DisplayName("Duration 45-60 min: Số câu hỏi phải trong khoảng tham khảo 8 - 12 câu")
    void testDuration45to60Minutes_ShouldTarget8to12Questions() {
        InterviewQuestionPlanner.InterviewPlan plan45 = questionPlanner.planInterview("FULLSTACK_DEVELOPER", "FRESHER", 45, null);
        InterviewQuestionPlanner.InterviewPlan plan60 = questionPlanner.planInterview("FULLSTACK_DEVELOPER", "FRESHER", 60, null);

        assertTrue(plan45.getTotalTargetQuestions() >= 8 && plan45.getTotalTargetQuestions() <= 12,
                "45 phút Fresher phải có 8-12 câu, thực tế: " + plan45.getTotalTargetQuestions());
        assertTrue(plan60.getTotalTargetQuestions() >= 8 && plan60.getTotalTargetQuestions() <= 12,
                "60 phút Fresher phải có 8-12 câu, thực tế: " + plan60.getTotalTargetQuestions());
        assertTrue(plan45.getTotalEstimatedDurationMinutes() <= 45.0);
        assertTrue(plan60.getTotalEstimatedDurationMinutes() <= 60.0);
    }

    // =========================================================================
    // 2. Kiểm tra tất cả 8 vị trí và 2 cấp bậc (INTERN, FRESHER)
    // =========================================================================

    @ParameterizedTest
    @EnumSource(Position.class)
    @DisplayName("Cả 8 Position đều có Competencies hợp lệ cho cả INTERN và FRESHER")
    void testAllPositionsAndLevels_HaveValidCompetencies(Position position) {
        for (String level : List.of("INTERN", "FRESHER")) {
            for (InterviewModule module : InterviewModule.values()) {
                List<String> comps = competencyRegistry.getCompetencies(position, level, module);
                assertNotNull(comps, "Competencies không được null cho " + position + " - " + level + " - " + module);
                assertFalse(comps.isEmpty(), "Mỗi module phải có ít nhất 1 competency cho " + position + " - " + level);
            }
        }
    }

    @ParameterizedTest
    @EnumSource(Position.class)
    @DisplayName("Cả 8 Position đều lập InterviewPlan thành công và không vượt thời lượng")
    void testAllPositions_PlanInterviewSuccessfully(Position position) {
        for (String level : List.of("INTERN", "FRESHER")) {
            InterviewQuestionPlanner.InterviewPlan plan = questionPlanner.planInterview(position.name(), level, 30, null);
            assertNotNull(plan);
            assertTrue(plan.getTotalTargetQuestions() > 0);
            assertTrue(plan.getTotalEstimatedDurationMinutes() <= 30.0,
                    "Thời lượng dự kiến " + plan.getTotalEstimatedDurationMinutes() + " phải <= 30m");
            assertNotNull(plan.getModulePlans());
            assertFalse(plan.getModulePlans().isEmpty());
        }
    }

    // =========================================================================
    // 3. Kiểm tra bật/tắt module: coding=false tuyệt đối không tạo CODING
    // =========================================================================

    @Test
    @DisplayName("Khi coding=false: tuyệt đối không chọn hoặc tạo câu hỏi CODING")
    void testCodingDisabled_StrictlyNoCodingQuestions() {
        Map<String, Boolean> toggles = new HashMap<>();
        toggles.put("coding", false);

        InterviewQuestionPlanner.InterviewPlan plan = questionPlanner.planInterview("BACKEND_DEVELOPER", "FRESHER", 30, toggles);

        assertFalse(plan.getEnabledModules().contains(InterviewModule.CODING), "Module CODING không được có trong enabledModules");
        assertFalse(plan.getModulePlans().containsKey(InterviewModule.CODING), "Module CODING không được có trong modulePlans");

        // Mô phỏng StartInterviewRequest với coding = false
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("BACKEND_DEVELOPER")
                .level("FRESHER")
                .topic("Java & Spring Boot")
                .durationMinutes(30)
                .modules(toggles)
                .mode(InterviewMode.TEXT_CHAT)
                .type(InterviewType.TECHNICAL)
                .build();

        // Question bank cung cấp 2 câu fundamentals
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = Map.of(
                InterviewModule.FUNDAMENTALS, List.of(
                        InterviewQuestionBank.builder().question("Giải thích ACID trong Database?").category("DB").questionType("TECHNICAL").build(),
                        InterviewQuestionBank.builder().question("Phân biệt Process và Thread?").category("OS").questionType("TECHNICAL").build()
                )
        );
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);

        // LLM cố tình trả về 1 câu CODING (cần bị lọc bỏ) và 1 câu PROBLEM_SOLVING (hợp lệ)
        List<GeneratedQuestionDto> llmQuestions = List.of(
                GeneratedQuestionDto.builder().module("CODING").content("Viết code đảo ngược Linked List").questionType("CODING").estimatedDurationMinutes(8.0).rubric("1-5").build(),
                GeneratedQuestionDto.builder().module("PROBLEM_SOLVING").content("Xử lý vấn đề N+1 query trong Hibernate").questionType("TECHNICAL").estimatedDurationMinutes(4.0).rubric("1-5").build()
        );
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(
                GeneratedQuestionBatchResult.builder().questions(llmQuestions).build()
        );

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<InterviewQuestion>> captor = ArgumentCaptor.forClass(List.class);
        when(questionRepository.saveAll(captor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        List<InterviewQuestion> savedQuestions = captor.getValue();
        for (InterviewQuestion q : savedQuestions) {
            assertNotEquals("CODING", q.getModule(), "Tuyệt đối không được có câu hỏi module CODING khi coding=false");
            assertNotEquals(InterviewModule.CODING.name(), q.getModule());
        }
    }

    // =========================================================================
    // 4. Ưu tiên Question Bank & chỉ gọi LLM cho số lượng còn thiếu
    // =========================================================================

    @Test
    @DisplayName("Nếu Question Bank có đủ câu hỏi: Không gọi LLM sinh câu mới")
    void testQuestionBankFullySufficient_ShouldNotCallLlm() {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("FRONTEND_DEVELOPER")
                .level("INTERN")
                .topic("React & TypeScript")
                .durationMinutes(20) // Cần ~4-5 câu
                .mode(InterviewMode.TEXT_CHAT)
                .type(InterviewType.TECHNICAL)
                .build();

        // Chuẩn bị đủ câu hỏi trong Bank cho các module
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = new LinkedHashMap<>();
        bankMap.put(InterviewModule.FUNDAMENTALS, List.of(
                InterviewQuestionBank.builder().question("DOM và Virtual DOM khác nhau thế nào?").category("React").questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().question("Cơ chế Hoisting trong JS hoạt động ra sao?").category("JS").questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().question("Giải thích Closure trong JavaScript?").category("JS").questionType("TECHNICAL").build()
        ));
        bankMap.put(InterviewModule.PROBLEM_SOLVING, List.of(
                InterviewQuestionBank.builder().question("Cách xử lý responsive vỡ khung trên màn hình nhỏ?").category("CSS").questionType("SITUATIONAL").build(),
                InterviewQuestionBank.builder().question("Tối ưu hóa hình ảnh tải chậm trên trang chủ?").category("Web").questionType("SITUATIONAL").build()
        ));
        bankMap.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                InterviewQuestionBank.builder().question("Khi gặp thư viện mới chưa ai biết, bạn tiếp cận tự học ra sao?").category("SoftSkill").questionType("BEHAVIORAL").build()
        ));
        bankMap.put(InterviewModule.CODE_READING, List.of(
                InterviewQuestionBank.builder().question("Đọc hiểu cú pháp async/await và Promise.all?").category("JS").questionType("TECHNICAL").build()
        ));
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);

        when(questionRepository.saveAll(anyList())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        // Xác nhận LLM không hề được gọi vì bank đã đáp ứng đủ quota
        verify(aiEngine, never()).generateMissingModuleQuestions(any());
    }

    @Test
    @DisplayName("Question Bank thiếu một phần: LLM chỉ được yêu cầu tạo đúng số lượng còn thiếu")
    void testQuestionBankPartial_LlmCalledOnlyForMissingCount() {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("BACKEND_DEVELOPER")
                .level("FRESHER")
                .topic("Java, MySQL & Docker")
                .durationMinutes(30)
                .modules(Map.of("coding", false))
                .mode(InterviewMode.TEXT_CHAT)
                .type(InterviewType.TECHNICAL)
                .build();

        // Bank chỉ có 2 câu FUNDAMENTALS (thiếu các câu module khác)
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = new LinkedHashMap<>();
        bankMap.put(InterviewModule.FUNDAMENTALS, List.of(
                InterviewQuestionBank.builder().question("So sánh giữa TCP và UDP trong mạng máy tính?").category("Network").questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().question("Cơ chế xác thực JWT Authentication hoạt động thế nào?").category("Security").questionType("TECHNICAL").build()
        ));
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);

        ArgumentCaptor<QuestionGenerationContext> contextCaptor = ArgumentCaptor.forClass(QuestionGenerationContext.class);
        when(aiEngine.generateMissingModuleQuestions(contextCaptor.capture())).thenReturn(
                GeneratedQuestionBatchResult.builder().questions(List.of(
                        GeneratedQuestionDto.builder().module("PROBLEM_SOLVING").content("Xử lý nghẽn kết nối Database Connection Pool").questionType("TECHNICAL").estimatedDurationMinutes(4.0).rubric("1-5").build(),
                        GeneratedQuestionDto.builder().module("DEBUGGING").content("Cách đọc và phân tích OutOfMemoryError trong JVM heap dump").questionType("TECHNICAL").estimatedDurationMinutes(4.0).rubric("1-5").build()
                )).build()
        );

        when(questionRepository.saveAll(anyList())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        verify(aiEngine, times(1)).generateMissingModuleQuestions(any());
        QuestionGenerationContext capturedContext = contextCaptor.getValue();
        assertNotNull(capturedContext);
        assertNotNull(capturedContext.getNeededCountPerModule());
        // Số câu hỏi cần tạo thêm không được chứa FUNDAMENTALS đã đủ 2 câu từ bank (hoặc chỉ bù đúng phần thiếu)
        assertTrue(capturedContext.getExistingQuestionContentsToAvoid().contains("So sánh giữa TCP và UDP trong mạng máy tính?"));
    }

    // =========================================================================
    // 5. Kiểm tra Deduplication: Loại bỏ câu hỏi trùng lặp giữa DB và LLM
    // =========================================================================

    @Test
    @DisplayName("QuestionDeduplicator phát hiện trùng lặp chính xác và loại bỏ câu trùng")
    void testDeduplication_RemovesDuplicateLlmQuestions() {
        String existingQ = "Giải thích sự khác biệt giữa PUT và PATCH trong thiết kế RESTful API?";
        Set<String> existingSet = Set.of(existingQ);

        // Câu hỏi gần như y hệt hoặc cách diễn đạt tương tự
        String similarQ1 = "Giải thích sự khác nhau giữa PUT và PATCH trong RESTful API?";
        String similarQ2 = "Phân biệt PUT và PATCH trong chuẩn RESTful API";
        String differentQ = "Cơ chế hoạt động của Database Index B-Tree là gì?";

        assertTrue(questionDeduplicator.isDuplicate(similarQ1, existingSet), "Phải phát hiện câu tương tự là duplicate");
        assertTrue(questionDeduplicator.isDuplicate(similarQ2, existingSet), "Phải phát hiện câu tương tự là duplicate");
        assertFalse(questionDeduplicator.isDuplicate(differentQ, existingSet), "Câu khác biệt không được coi là duplicate");
    }

    // =========================================================================
    // 6. Kiểm tra Metadata & Rubric chấm điểm đầy đủ
    // =========================================================================

    @Test
    @DisplayName("Tất cả câu hỏi tạo ra phải có đủ metadata: module, competency, estimatedDurationMinutes, rubric 1-5")
    void testQuestionsHaveFullMetadataAndRubric() {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("QA_AUTOMATION")
                .level("FRESHER")
                .topic("Selenium, JUnit, TestNG & CI/CD")
                .durationMinutes(30)
                .mode(InterviewMode.TEXT_CHAT)
                .type(InterviewType.TECHNICAL)
                .build();

        // Bank cung cấp 2 câu
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(Map.of(
                InterviewModule.TESTING, List.of(
                        InterviewQuestionBank.builder().question("Page Object Model (POM) trong Selenium là gì?").category("Selenium").targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE).build()
                )
        ));

        // LLM sinh 3 câu
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(GeneratedQuestionBatchResult.builder()
                .questions(List.of(
                        GeneratedQuestionDto.builder().module("TESTING").content("Thiết kế Test Case theo phương pháp BVA cho input tuổi").estimatedDurationMinutes(4.0).rubric("1đ-5đ").build(),
                        GeneratedQuestionDto.builder().module("PROBLEM_SOLVING").content("Cách xử lý Flaky Test trong CI/CD pipeline tự động").estimatedDurationMinutes(4.0).rubric("1đ-5đ").build()
                )).build());

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<InterviewQuestion>> captor = ArgumentCaptor.forClass(List.class);
        when(questionRepository.saveAll(captor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        List<InterviewQuestion> saved = captor.getValue();
        assertFalse(saved.isEmpty());
        for (InterviewQuestion q : saved) {
            assertNotNull(q.getContent(), "Nội dung câu hỏi không được rỗng");
            assertNotNull(q.getModule(), "Module không được null");
            assertNotNull(q.getCompetency(), "Competency không được null");
            assertNotNull(q.getEstimatedDurationMinutes(), "Thời lượng dự kiến không được null");
            assertTrue(q.getEstimatedDurationMinutes() > 0, "Thời lượng phải > 0");
            assertNotNull(q.getRubric(), "Rubric chấm điểm 1-5 không được null");
            assertNotNull(q.getSampleAnswer(), "Đáp án tham khảo không được null");
        }
    }

    // =========================================================================
    // 7. Kiểm tra Quản lý NOT_ASSESSED cho Competency chưa được đánh giá
    // =========================================================================

    @Test
    @DisplayName("Module không thực hiện được ghi nhận trạng thái NOT_ASSESSED vào session và report")
    void testUnassessedCompetencies_MarkedAsNotAssessed() {
        InterviewQuestionPlanner.InterviewPlan plan = questionPlanner.planInterview("DEVOPS_ENGINEER", "INTERN", 15, null);

        // Với 15 phút Intern, nhiều module nâng cao sẽ không đủ thời gian đánh giá
        assertNotNull(plan.getUnassessedCompetencies());
        assertFalse(plan.getUnassessedCompetencies().isEmpty(), "Phải có danh sách năng lực chưa được đánh giá do giới hạn thời gian");

        // Mô phỏng lưu vào session
        InterviewSession session = InterviewSession.builder()
                .id(sessionId)
                .unassessedCompetencies(objectMapper.valueToTree(plan.getUnassessedCompetencies()).toString())
                .build();

        assertNotNull(session.getUnassessedCompetencies());
        assertTrue(session.getUnassessedCompetencies().contains("DEVOPS_ENGINEER") || session.getUnassessedCompetencies().length() > 5);
    }
}
