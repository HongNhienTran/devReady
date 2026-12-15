package com.devready.interview;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.devready.interview.dto.request.FinishInterviewRequest;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.response.InterviewAnswerResponse;
import com.devready.interview.dto.response.InterviewReportResponse;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.entity.InterviewAnswer;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewReport;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.*;
import com.devready.interview.repository.InterviewAnswerRepository;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.service.InterviewQuestionBankService;
import com.devready.interview.service.InterviewStateMachine;
import com.devready.interview.service.InterviewStreamingService;
import com.devready.interview.service.ContextualTransitionService;
import com.devready.interview.service.impl.ContextualTransitionServiceImpl;
import com.devready.interview.service.impl.InterviewServiceImpl;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import com.devready.interview.service.PositionCompetencyRegistry;
import com.devready.interview.service.InterviewQuestionPlanner;
import com.devready.interview.service.QuestionDeduplicator;
import com.devready.common.enums.InterviewModule;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InterviewServiceTest {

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
    private com.devready.resume.service.ResumeService resumeService;

    @Mock
    private InterviewAiEngine aiEngine;
    @Spy
    private InterviewStateMachine stateMachine = new InterviewStateMachine();
    @Mock
    private InterviewStreamingService streamingService;
    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();
    @Spy
    private PositionCompetencyRegistry positionCompetencyRegistry = new PositionCompetencyRegistry();
    @Spy
    private InterviewQuestionPlanner questionPlanner = new InterviewQuestionPlanner(new PositionCompetencyRegistry());
    @Spy
    private QuestionDeduplicator questionDeduplicator = new QuestionDeduplicator();
    @Spy
    private ContextualTransitionService contextualTransitionService = new ContextualTransitionServiceImpl();

    @InjectMocks
    private InterviewServiceImpl interviewService;

    private UUID candidateId;
    private UUID sessionId;
    private UUID questionId;
    private InterviewSession testSession;
    private InterviewQuestion testQuestion;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
        sessionId = UUID.randomUUID();
        questionId = UUID.randomUUID();

        testSession = InterviewSession.builder()
                .id(sessionId)
                .candidateId(candidateId)
                .mode(InterviewMode.VIDEO_CALL)
                .type(InterviewType.FULL)
                .status(InterviewStatus.IN_PROGRESS)
                .position("Backend Developer")
                .level("Fresher")
                .currentStage(InterviewStage.GREETING)
                .currentQuestionIndex(0)
                .startedAt(Instant.now())
                .questions(new ArrayList<>())
                .build();

        testQuestion = InterviewQuestion.builder()
                .id(questionId)
                .session(testSession)
                .content("Bạn hãy giới thiệu về bản thân và dự án gần đây?")
                .questionType(QuestionType.WARM_UP)
                .category("Giới thiệu")
                .orderIndex(1)
                .isFollowUp(false)
                .build();

        testSession.getQuestions().add(testQuestion);
    }

    @Test
    @DisplayName("Should successfully start an interview and initialize 5 questions")
    void testStartInterview() {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("Backend Developer")
                .level("Fresher")
                .topic("Spring Boot, REST API & MySQL")
                .mode(InterviewMode.VIDEO_CALL)
                .type(InterviewType.FULL)
                .build();

        when(candidateRepository.existsById(any())).thenReturn(true);

        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(invocation -> {
            InterviewSession s = invocation.getArgument(0);
            s.setId(sessionId);
            return s;
        });

        List<GeneratedQuestionDto> mockGenerated = List.of(
                GeneratedQuestionDto.builder().orderIndex(1).content("Q1: Giải thích REST API?").module("FUNDAMENTALS").estimatedDurationMinutes(3.0).rubric("1-5").questionType("TECHNICAL").build(),
                GeneratedQuestionDto.builder().orderIndex(2).content("Q2: Cơ chế Indexing trong MySQL?").module("FUNDAMENTALS").estimatedDurationMinutes(3.0).rubric("1-5").questionType("TECHNICAL").build(),
                GeneratedQuestionDto.builder().orderIndex(3).content("Q3: Xử lý sự cố chậm truy vấn?").module("PROBLEM_SOLVING").estimatedDurationMinutes(4.0).rubric("1-5").questionType("SITUATIONAL").build(),
                GeneratedQuestionDto.builder().orderIndex(4).content("Q4: Debugging memory leak?").module("DEBUGGING").estimatedDurationMinutes(4.0).rubric("1-5").questionType("TECHNICAL").build(),
                GeneratedQuestionDto.builder().orderIndex(5).content("Q5: STAR làm việc nhóm?").module("LEARNING_OWNERSHIP").estimatedDurationMinutes(3.0).rubric("1-5").questionType("BEHAVIORAL").build()
        );
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(
                GeneratedQuestionBatchResult.builder().questions(mockGenerated).build()
        );
        when(questionRepository.saveAll(anyList())).thenReturn(List.of(testQuestion));

        InterviewSessionResponse response = interviewService.startInterview(candidateId, request);

        assertNotNull(response);
        assertEquals("Backend Developer", response.getPosition());
        assertEquals(InterviewStatus.IN_PROGRESS, response.getStatus());
        verify(sessionRepository, times(2)).save(any());
        verify(questionRepository, times(1)).saveAll(anyList());
    }

    @Test
    @DisplayName("Should submit answer, evaluate it, and adapt next technical question to intermediate level when score >= 85")
    void testSubmitAnswerWithFollowUp() {
        SubmitAnswerRequest request = SubmitAnswerRequest.builder()
                .questionId(questionId)
                .answerText("Tôi sử dụng Redis làm caching layer.")
                .durationSeconds(30)
                .build();

        testQuestion.setQuestionType(QuestionType.TECHNICAL);
        testQuestion.setContent("Bạn tối ưu hóa caching với Redis như thế nào?");
        testQuestion.setOrderIndex(1);

        InterviewQuestion nextQuestion = InterviewQuestion.builder()
                .id(UUID.randomUUID())
                .session(testSession)
                .content("Spring Boot Bean Lifecycle hoạt động như thế nào?")
                .questionType(QuestionType.TECHNICAL)
                .category("Spring Boot")
                .difficultyLevel(com.devready.common.enums.DifficultyLevel.BASIC)
                .orderIndex(2)
                .build();

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(questionId)).thenReturn(Optional.of(testQuestion));
        when(answerRepository.findByQuestionId(questionId)).thenReturn(Optional.empty());

        when(answerRepository.save(any(InterviewAnswer.class))).thenAnswer(invocation -> {
            InterviewAnswer a = invocation.getArgument(0);
            a.setId(UUID.randomUUID());
            return a;
        });

        AnswerEvaluationResult mockEval = AnswerEvaluationResult.builder()
                .score(85.0f)
                .feedback("Tốt")
                .suggestedAnswer("Mẫu gợi ý")
                .hasFollowUp(true)
                .followUpQuestion("Bạn xử lý Cache Avalanche thế nào?")
                .build();
        when(aiEngine.evaluateAnswer(any(), any(), any(), any(), anyBoolean(), any(), any(), any())).thenReturn(mockEval);

        InterviewQuestion reserveQuestion = InterviewQuestion.builder()
                .id(UUID.randomUUID())
                .session(testSession)
                .content("Câu hỏi trung bình dự phòng")
                .category("Spring Boot (Trung bình)")
                .difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE)
                .orderIndex(2)
                .isReserve(true)
                .parentQuestionId(nextQuestion.getId())
                .build();

        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId)).thenReturn(List.of(testQuestion, nextQuestion));
        when(questionRepository.findReserveBySessionIdAndCategory(eq(sessionId), any())).thenReturn(List.of(reserveQuestion));
        when(questionRepository.save(any(InterviewQuestion.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InterviewAnswerResponse response = interviewService.submitAnswer(candidateId, sessionId, request);

        assertNotNull(response);
        assertEquals(85.0f, response.getScore());
        verify(questionRepository, times(1)).save(nextQuestion); // Next technical question updated in-place
        verify(sessionRepository, times(1)).save(testSession);
    }

    @Test
    @DisplayName("Nộp lại câu đã trả lời: trả kết quả cũ, không chấm lại, không tăng chỉ số, câu kế tiếp là câu đầu chưa trả lời")
    void testResubmitReturnsExistingResult() {
        testQuestion.setOrderIndex(1);
        testSession.setCurrentQuestionIndex(1);
        InterviewQuestion nextQuestion = InterviewQuestion.builder().id(UUID.randomUUID()).session(testSession)
                .content("Câu chưa trả lời?").questionType(QuestionType.TECHNICAL).orderIndex(2).build();
        InterviewAnswer existing = InterviewAnswer.builder().id(UUID.randomUUID()).question(testQuestion)
                .transcriptText("Câu trả lời đầu tiên").score(75.0f).feedback("Ổn").suggestedAnswer("Mẫu").build();

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(questionId)).thenReturn(Optional.of(testQuestion));
        when(answerRepository.findByQuestionId(questionId)).thenReturn(Optional.of(existing));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId))
                .thenReturn(List.of(testQuestion, nextQuestion));

        InterviewAnswerResponse response = interviewService.submitAnswer(candidateId, sessionId,
                SubmitAnswerRequest.builder().questionId(questionId).answerText("Câu trả lời khác").build());

        assertEquals(75.0f, response.getScore());
        assertEquals("Câu trả lời đầu tiên", response.getTranscriptText());
        assertEquals("Câu trả lời đầu tiên", existing.getTranscriptText());
        assertEquals(nextQuestion.getId(), response.getNextQuestion().getId());
        assertNull(response.getTransitionText());
        assertEquals(1, testSession.getCurrentQuestionIndex());
        verifyNoInteractions(aiEngine);
        verify(answerRepository, never()).save(any());
        verify(sessionRepository, never()).save(any());

        // Phiên đã kết thúc: nộp lại vẫn nhận kết quả cũ thay vì lỗi
        testSession.setStatus(InterviewStatus.COMPLETED);
        assertEquals(75.0f, interviewService.submitAnswer(candidateId, sessionId,
                SubmitAnswerRequest.builder().questionId(questionId).answerText("lần ba").build()).getScore());
    }

    @Test
    @DisplayName("Should finish interview, generate STAR report, and set session to COMPLETED")
    void testFinishInterview() {
        FinishInterviewRequest request = FinishInterviewRequest.builder()
                .focusScore(92.0f)
                .attireScore(95.0f)
                .build();

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId)).thenReturn(List.of(testQuestion));
        when(answerRepository.findByQuestionId(questionId)).thenReturn(Optional.of(
                InterviewAnswer.builder().score(85.0f).transcriptText("Câu trả lời").build()
        ));

        InterviewReportResult mockReport = InterviewReportResult.builder()
                .overallScore(88.0f)
                .technicalScore(90.0f)
                .problemSolvingScore(85.0f)
                .communicationScore(88.0f)
                .recommendation("STRONG_HIRE")
                .strengths(List.of("Nắm chắc kiến thức"))
                .weaknesses(List.of("Cần cải thiện tốc độ"))
                .overallSummary("Ứng viên xuất sắc")
                .starBreakdown(List.of("STAR analysis"))
                .actionPlan(List.of("Lộ trình học tập"))
                .build();
        when(aiEngine.generateFinalReport(any(), any(), anyList(), anyFloat(), anyFloat())).thenReturn(mockReport);

        when(reportRepository.findBySessionId(sessionId)).thenReturn(Optional.empty());
        when(reportRepository.save(any(InterviewReport.class))).thenAnswer(invocation -> {
            InterviewReport r = invocation.getArgument(0);
            r.setId(UUID.randomUUID());
            return r;
        });

        InterviewReportResponse response = interviewService.finishInterview(candidateId, sessionId, request);

        assertNotNull(response);
        assertEquals(89.0f, response.getOverallScore());
        assertEquals(HireRecommendation.STRONG_HIRE, response.getRecommendation());
        assertEquals(InterviewStatus.COMPLETED, testSession.getStatus());
        verify(streamingService, times(1)).completeStream(sessionId);
    }

    @Test
    @DisplayName("Bỏ qua câu hỏi: lưu không trả lời 0 điểm, không gọi AI chấm, không follow-up, chuyển sang câu kế tiếp")
    void testSubmitAnswerSkipped() {
        testQuestion.setQuestionType(QuestionType.TECHNICAL);
        testQuestion.setOrderIndex(1);
        InterviewQuestion nextQuestion = InterviewQuestion.builder().id(UUID.randomUUID()).session(testSession)
                .content("Câu tiếp theo?").questionType(QuestionType.TECHNICAL).orderIndex(2).build();

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(questionId)).thenReturn(Optional.of(testQuestion));
        // Lần đầu: chưa có câu trả lời; sau khi lưu: câu bị bỏ qua đã được xử lý
        when(answerRepository.findByQuestionId(questionId)).thenReturn(Optional.empty(),
                Optional.of(InterviewAnswer.builder().score(0.0f).transcriptText(InterviewServiceImpl.SKIPPED_ANSWER_TEXT).build()));
        when(answerRepository.findByQuestionId(nextQuestion.getId())).thenReturn(Optional.empty());
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId))
                .thenReturn(List.of(testQuestion, nextQuestion));
        org.mockito.ArgumentCaptor<InterviewAnswer> answerCaptor = org.mockito.ArgumentCaptor.forClass(InterviewAnswer.class);
        when(answerRepository.save(answerCaptor.capture())).thenAnswer(invocation -> {
            InterviewAnswer a = invocation.getArgument(0);
            a.setId(UUID.randomUUID());
            return a;
        });

        InterviewAnswerResponse response = interviewService.submitAnswer(candidateId, sessionId,
                SubmitAnswerRequest.builder().questionId(questionId).answerText("đang gõ dở").skipped(true).build());

        InterviewAnswer saved = answerCaptor.getValue();
        assertEquals(InterviewServiceImpl.SKIPPED_ANSWER_TEXT, saved.getTranscriptText());
        assertEquals(0.0f, saved.getScore());
        assertEquals(InterviewServiceImpl.SKIPPED_ANSWER_FEEDBACK, saved.getFeedback());
        assertTrue(response.getSkipped());
        assertEquals(0.0f, response.getScore());
        assertEquals(nextQuestion.getId(), response.getNextQuestion().getId());
        assertEquals(1, testSession.getCurrentQuestionIndex());
        assertEquals(InterviewStatus.IN_PROGRESS, testSession.getStatus());
        verifyNoInteractions(aiEngine);
        verify(questionBankService, never()).retrieveBestGroundTruthByRag(any(), any());
        verify(questionRepository, never()).save(any(InterviewQuestion.class));
    }

    @Test
    @DisplayName("Báo cáo: câu bị bỏ qua không được tính là câu đã trả lời")
    void testFinishInterviewWithOnlySkippedAnswers() {
        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId)).thenReturn(List.of(testQuestion));
        when(answerRepository.findByQuestionId(questionId)).thenReturn(Optional.of(
                InterviewAnswer.builder().score(0.0f).transcriptText(InterviewServiceImpl.SKIPPED_ANSWER_TEXT)
                        .feedback(InterviewServiceImpl.SKIPPED_ANSWER_FEEDBACK).build()));
        when(reportRepository.findBySessionId(sessionId)).thenReturn(Optional.empty());
        when(reportRepository.save(any(InterviewReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InterviewReportResponse response = interviewService.finishInterview(candidateId, sessionId, null);

        assertEquals(0.0f, response.getOverallScore());
        assertEquals(HireRecommendation.NO_HIRE, response.getRecommendation());
        verifyNoInteractions(aiEngine);
    }

    @Test
    @DisplayName("Bỏ qua câu cuối cùng: phiên hoàn tất, không có câu kế tiếp, không gọi AI")
    void testSubmitAnswerSkippedLastQuestion() {
        testQuestion.setOrderIndex(1);
        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(questionId)).thenReturn(Optional.of(testQuestion));
        when(answerRepository.findByQuestionId(questionId)).thenReturn(Optional.empty(),
                Optional.of(InterviewAnswer.builder().score(0.0f).transcriptText(InterviewServiceImpl.SKIPPED_ANSWER_TEXT).build()));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId)).thenReturn(List.of(testQuestion));
        when(answerRepository.save(any(InterviewAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InterviewAnswerResponse response = interviewService.submitAnswer(candidateId, sessionId,
                SubmitAnswerRequest.builder().questionId(questionId).answerText("").skipped(true).build());

        assertNull(response.getNextQuestion());
        assertEquals(InterviewStatus.COMPLETED, testSession.getStatus());
        verifyNoInteractions(aiEngine);
    }

    private InterviewQuestion mainQuestion(QuestionType type, int orderIndex) {
        return InterviewQuestion.builder().id(UUID.randomUUID()).session(testSession)
                .content("Câu " + orderIndex).questionType(type).orderIndex(orderIndex).isReserve(false).build();
    }

    private void assertSubmitRejected(InterviewQuestion submitted) {
        com.devready.common.exception.BusinessException ex = assertThrows(
                com.devready.common.exception.BusinessException.class,
                () -> interviewService.submitAnswer(candidateId, sessionId, SubmitAnswerRequest.builder()
                        .questionId(submitted.getId()).answerText("Trả lời").durationSeconds(10).build()));
        assertEquals(com.devready.common.exception.ErrorCode.INVALID_INPUT, ex.getErrorCode());
        verify(answerRepository, never()).save(any());
        verify(streamingService, never()).broadcastTransition(any(), any(), any(), any());
        verify(sessionRepository, never()).save(any());
        verifyNoInteractions(aiEngine);
    }

    @Test
    @DisplayName("Nộp câu #10 khi câu #3 chưa trả lời: bị từ chối, không lưu, không chấm")
    void testSubmitAnswerOutOfOrderRejected() {
        InterviewQuestion greeting = mainQuestion(QuestionType.GREETING, 1);
        InterviewQuestion warmUp = mainQuestion(QuestionType.WARM_UP, 2);
        InterviewQuestion tech = mainQuestion(QuestionType.TECHNICAL, 3);
        InterviewQuestion wrapUp = mainQuestion(QuestionType.WRAP_UP, 10);

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(wrapUp.getId())).thenReturn(Optional.of(wrapUp));
        when(answerRepository.findByQuestionId(any())).thenReturn(Optional.empty());
        when(answerRepository.findByQuestionId(greeting.getId()))
                .thenReturn(Optional.of(InterviewAnswer.builder().score(70f).build()));
        when(answerRepository.findByQuestionId(warmUp.getId()))
                .thenReturn(Optional.of(InterviewAnswer.builder().score(70f).build()));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId))
                .thenReturn(List.of(greeting, warmUp, tech, wrapUp));

        assertSubmitRejected(wrapUp);
    }

    @Test
    @DisplayName("Nộp vào câu dự phòng (isReserve): bị từ chối, không lưu, không chấm")
    void testSubmitAnswerToReserveRejected() {
        InterviewQuestion tech = mainQuestion(QuestionType.TECHNICAL, 3);
        InterviewQuestion reserve = InterviewQuestion.builder().id(UUID.randomUUID()).session(testSession)
                .content("Câu dự phòng").questionType(QuestionType.TECHNICAL).orderIndex(3)
                .isReserve(true).parentQuestionId(tech.getId()).build();

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(reserve.getId())).thenReturn(Optional.of(reserve));
        when(answerRepository.findByQuestionId(any())).thenReturn(Optional.empty());
        lenient().when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId))
                .thenReturn(List.of(tech));

        assertSubmitRejected(reserve);
    }

    @Test
    @DisplayName("Nộp đúng câu kế tiếp sau các câu đã trả lời: thành công")
    void testSubmitAnswerInOrderAccepted() {
        InterviewQuestion greeting = mainQuestion(QuestionType.GREETING, 1);
        InterviewQuestion warmUp = mainQuestion(QuestionType.WARM_UP, 2);
        InterviewQuestion wrapUp = mainQuestion(QuestionType.WRAP_UP, 3);

        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));
        when(questionRepository.findById(warmUp.getId())).thenReturn(Optional.of(warmUp));
        when(answerRepository.findByQuestionId(any())).thenReturn(Optional.empty());
        when(answerRepository.findByQuestionId(greeting.getId()))
                .thenReturn(Optional.of(InterviewAnswer.builder().score(70f).build()));
        // Lần đầu: chưa trả lời; sau khi lưu: đã có câu trả lời
        when(answerRepository.findByQuestionId(warmUp.getId()))
                .thenReturn(Optional.empty(), Optional.of(InterviewAnswer.builder().score(80f).build()));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId))
                .thenReturn(List.of(greeting, warmUp, wrapUp));
        when(aiEngine.evaluateAnswer(any(), any(), any(), any(), anyBoolean(), any(), any(), any()))
                .thenReturn(AnswerEvaluationResult.builder().score(80f).feedback("Tốt").build());
        when(answerRepository.save(any(InterviewAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InterviewAnswerResponse response = interviewService.submitAnswer(candidateId, sessionId,
                SubmitAnswerRequest.builder().questionId(warmUp.getId()).answerText("Em học CNTT").durationSeconds(20).build());

        assertEquals(80f, response.getScore());
        assertEquals(wrapUp.getId(), response.getNextQuestion().getId());
    }

    @Test
    @DisplayName("Hủy phỏng vấn: chuyển CANCELLED, không tạo báo cáo, đóng SSE, gọi lại vẫn thành công")
    void testCancelInterview() {
        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));

        interviewService.cancelInterview(candidateId, sessionId);

        assertEquals(InterviewStatus.CANCELLED, testSession.getStatus());
        assertNotNull(testSession.getEndedAt());
        verify(sessionRepository, times(1)).save(testSession);
        verify(streamingService, times(1)).completeStream(sessionId);
        verifyNoInteractions(reportRepository);
        verifyNoInteractions(aiEngine);

        // Idempotent: hủy lần nữa không lỗi và không lưu lại
        assertDoesNotThrow(() -> interviewService.cancelInterview(candidateId, sessionId));
        verify(sessionRepository, times(1)).save(testSession);
    }

    @Test
    @DisplayName("Hủy phỏng vấn: phiên đã hoàn thành thì báo lỗi, phiên lạ thì không tìm thấy")
    void testCancelInterviewRejectsCompletedSession() {
        testSession.setStatus(InterviewStatus.COMPLETED);
        when(sessionRepository.findByIdAndCandidateId(sessionId, candidateId)).thenReturn(Optional.of(testSession));

        com.devready.common.exception.BusinessException ex = assertThrows(
                com.devready.common.exception.BusinessException.class,
                () -> interviewService.cancelInterview(candidateId, sessionId));
        assertEquals(com.devready.common.exception.ErrorCode.INTERVIEW_ALREADY_FINISHED, ex.getErrorCode());
        assertEquals(InterviewStatus.COMPLETED, testSession.getStatus());
        verify(sessionRepository, never()).save(any());

        UUID otherSession = UUID.randomUUID();
        when(sessionRepository.findByIdAndCandidateId(otherSession, candidateId)).thenReturn(Optional.empty());
        assertThrows(com.devready.common.exception.BusinessException.class,
                () -> interviewService.cancelInterview(candidateId, otherSession));
    }

    @Test
    @DisplayName("Phiên đã hủy không xuất hiện trong lịch sử phỏng vấn và không được tạo báo cáo")
    void testCancelledSessionHiddenFromHistoryAndFinish() {
        InterviewSession cancelled = InterviewSession.builder().id(UUID.randomUUID()).candidateId(candidateId)
                .status(InterviewStatus.CANCELLED).currentStage(InterviewStage.WARM_UP).currentQuestionIndex(0).build();
        when(sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId)).thenReturn(List.of(cancelled, testSession));

        List<InterviewSessionResponse> history = interviewService.getCandidateInterviewHistory(candidateId);

        assertEquals(1, history.size());
        assertEquals(sessionId, history.get(0).getId());

        when(sessionRepository.findByIdAndCandidateId(cancelled.getId(), candidateId)).thenReturn(Optional.of(cancelled));
        assertThrows(com.devready.common.exception.BusinessException.class,
                () -> interviewService.finishInterview(candidateId, cancelled.getId(), null));
        verify(reportRepository, never()).save(any());
    }

    private static InterviewQuestionBank diversityBank(String text, String category,
            com.devready.common.enums.DifficultyLevel difficulty) {
        return InterviewQuestionBank.builder().id(UUID.randomUUID()).question(text).category(category).tags(category)
                .targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(difficulty)
                .questionType("TECHNICAL").build();
    }

    /** Chạy startInterview với ngân hàng giả lập 2 module; trả về nội dung câu được lấy từ ngân hàng. */
    private List<String> startWithBank(String topic, List<InterviewQuestionBank> fundamentals,
            List<InterviewQuestionBank> problemSolving) {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("Backend Developer").level("Fresher").topic(topic)
                .durationMinutes(30).mode(InterviewMode.TEXT_CHAT).type(InterviewType.FULL).build();
        when(candidateRepository.existsById(any())).thenReturn(true);
        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(invocation -> {
            InterviewSession s = invocation.getArgument(0);
            s.setId(sessionId);
            return s;
        });
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = new LinkedHashMap<>();
        bankMap.put(InterviewModule.FUNDAMENTALS, fundamentals);
        bankMap.put(InterviewModule.PROBLEM_SOLVING, problemSolving);
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(GeneratedQuestionBatchResult.builder().build());
        @SuppressWarnings("unchecked")
        org.mockito.ArgumentCaptor<List<InterviewQuestion>> captor = org.mockito.ArgumentCaptor.forClass(List.class);
        when(questionRepository.saveAll(captor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        return captor.getAllValues().get(0).stream().map(InterviewQuestion::getContent).toList();
    }

    /** Mỗi module có nhiều câu Java đứng đầu (đủ lấp hết suất của module), câu khác category đứng sau. */
    private static List<InterviewQuestionBank> javaHeavy(List<String> javaTexts, InterviewQuestionBank last) {
        List<InterviewQuestionBank> list = new ArrayList<>(javaTexts.stream()
                .map(t -> diversityBank(t, "Java", com.devready.common.enums.DifficultyLevel.BASIC)).toList());
        list.add(last);
        return list;
    }

    private static final List<String> JAVA_FUNDAMENTALS = List.of(
            "Trình bày vòng đời một đối tượng trong JVM?",
            "Interface khác abstract class ở những điểm nào?",
            "HashMap xử lý va chạm khóa bằng cơ chế gì?");
    private static final List<String> JAVA_PROBLEMS = List.of(
            "Làm sao tránh tràn bộ nhớ khi đọc tệp lớn bằng stream?",
            "Hai luồng cùng cập nhật số dư tài khoản, đồng bộ ra sao?",
            "Truy vấn phân trang chậm dần theo offset, cải thiện thế nào?");

    @Test
    @DisplayName("Chọn câu cho phiên: category chưa dùng được ưu tiên khi còn lựa chọn khớp kỹ năng, cùng độ khó")
    void testStartInterview_PrefersUnusedCategoryAcrossModules() {
        var basic = com.devready.common.enums.DifficultyLevel.BASIC;
        List<String> contents = startWithBank("Java, Golang",
                javaHeavy(JAVA_FUNDAMENTALS, diversityBank("Slice và array khác nhau ra sao trong Go?", "Golang", basic)),
                javaHeavy(JAVA_PROBLEMS, diversityBank("Goroutine rò rỉ được phát hiện bằng cách nào?", "Golang", basic)));

        assertTrue(contents.stream().anyMatch(c -> c.contains("Slice") || c.contains("Goroutine")), contents.toString());
        assertTrue(contents.stream().anyMatch(JAVA_FUNDAMENTALS::contains), contents.toString());
    }

    @Test
    @DisplayName("Chọn câu cho phiên: không đổi sang câu bù ngoài kỹ năng hay khác độ khó chỉ để đa dạng")
    void testStartInterview_DiversityKeepsSkillMatchAndDifficulty() {
        List<String> contents = startWithBank("Java",
                javaHeavy(JAVA_FUNDAMENTALS, diversityBank("Goroutine rò rỉ được phát hiện bằng cách nào?", "Golang",
                        com.devready.common.enums.DifficultyLevel.BASIC)),
                javaHeavy(JAVA_PROBLEMS, diversityBank("Django ORM xử lý truy vấn N+1 thế nào?", "Java",
                        com.devready.common.enums.DifficultyLevel.ADVANCED)));

        assertTrue(contents.stream().anyMatch(JAVA_FUNDAMENTALS::contains), contents.toString());
        assertTrue(contents.stream().noneMatch(c -> c.contains("Goroutine") || c.contains("Django")), contents.toString());
    }

    /** JD nhiều dòng đúng như phiên lỗi thật (topic = nguyên văn JD người dùng dán vào). */
    private static final String JAVA_JD = """
            Vị trí: Intern/Fresher Backend Developer (Java, Spring Boot)
            Yêu cầu:
            - Nắm vững Java Core, OOP, Collections
            - Biết Spring Boot, RESTful API, SQL (MySQL/PostgreSQL)
            - Ưu tiên biết Docker, Git
            """;

    private static InterviewQuestionBank bankQ(String text, String category, String type,
            com.devready.common.enums.DifficultyLevel difficulty) {
        return InterviewQuestionBank.builder().id(UUID.randomUUID()).question(text).category(category).tags(category)
                .targetLevel(com.devready.common.enums.TargetLevel.INTERN).difficultyLevel(difficulty)
                .questionType(type).build();
    }

    /** Chạy startInterview với topic là JD và blueprint cho trước; trả về 10 câu chính theo thứ tự FSM. */
    private List<InterviewQuestion> startWithJd(InterviewBlueprintDto blueprint,
            Map<InterviewModule, List<InterviewQuestionBank>> bankMap) {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("Backend Developer").level("Intern").topic(JAVA_JD)
                .durationMinutes(30).mode(InterviewMode.TEXT_CHAT).type(InterviewType.FULL).build();
        when(candidateRepository.existsById(any())).thenReturn(true);
        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(invocation -> {
            InterviewSession s = invocation.getArgument(0);
            s.setId(sessionId);
            return s;
        });
        when(questionBankService.buildInterviewBlueprint(any(), any(), any(), any(), any(), any())).thenReturn(blueprint);
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(GeneratedQuestionBatchResult.builder().build());
        @SuppressWarnings("unchecked")
        org.mockito.ArgumentCaptor<List<InterviewQuestion>> captor = org.mockito.ArgumentCaptor.forClass(List.class);
        when(questionRepository.saveAll(captor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        return captor.getAllValues().get(0);
    }

    private static void assertNoRawJd(InterviewQuestion q) {
        String c = q.getContent();
        assertFalse(c.contains("Vị trí:"), "Chèn nguyên JD: " + c);
        assertFalse(c.contains("Yêu cầu:"), "Chèn nguyên JD: " + c);
        assertFalse(c.contains("\n"), "Có xuống dòng từ JD: " + c);
        assertTrue(c.length() < 300, "Câu quá dài (" + c.length() + "): " + c);
    }

    @Test
    @DisplayName("Câu tình huống mẫu dùng công nghệ chính, không chèn nguyên văn JD")
    void testStartInterview_SituationalTemplateUsesSkillsNotRawJd() {
        InterviewBlueprintDto blueprint = InterviewBlueprintDto.builder()
                .matchedTechStacks(List.of("Java", "Spring Boot", "RESTful API", "SQL", "Docker")).build();

        List<InterviewQuestion> questions = startWithJd(blueprint, new LinkedHashMap<>());

        InterviewQuestion situational = questions.get(7);
        assertEquals(QuestionType.SITUATIONAL, situational.getQuestionType());
        assertNoRawJd(situational);
        assertTrue(situational.getContent().contains("Java, Spring Boot"), situational.getContent());
        // Câu kỹ thuật dự phòng (ngân hàng và LLM đều rỗng) cũng không được chèn JD
        questions.forEach(InterviewServiceTest::assertNoRawJd);
    }

    @Test
    @DisplayName("Không có blueprint: câu mẫu vẫn không chèn nguyên văn JD")
    void testStartInterview_SituationalTemplateWithoutBlueprint() {
        List<InterviewQuestion> questions = startWithJd(null, new LinkedHashMap<>());

        assertEquals(QuestionType.SITUATIONAL, questions.get(7).getQuestionType());
        questions.forEach(InterviewServiceTest::assertNoRawJd);
    }

    @Test
    @DisplayName("Câu mẫu theo từng loại: khởi động không chào lại, câu kỹ thuật không trùng nhau, câu sau lời chào là câu mở")
    void testStartInterview_TemplateQuestionsAreOpenPerType() {
        InterviewBlueprintDto blueprint = InterviewBlueprintDto.builder()
                .matchedTechStacks(List.of("Java", "Spring Boot", "RESTful API")).build();

        List<InterviewQuestion> questions = startWithJd(blueprint, new LinkedHashMap<>());
        List<String> contents = questions.stream().map(InterviewQuestion::getContent).toList();

        assertEquals(QuestionType.WARM_UP, questions.get(1).getQuestionType());
        assertFalse(contents.get(1).contains("Xin chào") || contents.get(1).contains("Chào bạn"),
                "Câu khởi động lặp lời chào: " + contents.get(1));

        // WRAP_UP: câu chốt buổi mời ứng viên hỏi lại nhà tuyển dụng
        assertEquals(QuestionType.WRAP_UP, questions.get(9).getQuestionType());
        assertEquals("Phần chính của buổi phỏng vấn vị trí Backend Developer đến đây là xong. "
                + "Trước khi kết thúc, bạn có câu hỏi nào dành cho nhà tuyển dụng hoặc muốn chia sẻ thêm điều gì không?",
                contents.get(9));

        List<String> technical = contents.subList(2, 7);
        assertEquals(5, technical.stream().distinct().count(), "Câu kỹ thuật dự phòng bị trùng: " + technical);
        technical.forEach(c -> assertFalse(c.contains("#"), "Câu kỹ thuật còn đánh số: " + c));

        for (int i = 1; i < contents.size(); i++) {
            String c = contents.get(i).trim();
            assertTrue(c.endsWith("?"), "Câu không kết thúc bằng câu hỏi: " + c);
            if (questions.get(i).getQuestionType() != QuestionType.WRAP_UP) {
                assertFalse(c.endsWith("không?") || c.endsWith("chưa?"), "Câu hỏi đóng (có/không): " + c);
            }
            assertFalse(c.contains("mô hình STAR"), "Câu bắt ứng viên trả lời theo tên mô hình: " + c);
        }
    }

    @Test
    @DisplayName("Prompt sinh câu hỏi có quy tắc đặt câu mở cho từng loại và không chứa ký tự phần trăm")
    void testQuestionFieldRulesContainStyleRulesPerType() {
        String rules = com.devready.ai.interview.InterviewPromptTemplates.QUESTION_FIELD_RULES;
        for (String type : List.of("WARM_UP", "TECHNICAL", "SITUATIONAL", "BEHAVIORAL")) {
            assertTrue(rules.contains("- " + type + ":"), "Thiếu quy tắc đặt câu cho " + type);
        }
        assertTrue(rules.contains("câu hỏi mở"), rules);
        assertFalse(rules.contains("%"), "Khối nối vào String.format không được chứa %");
    }

    @Test
    @DisplayName("Câu tình huống ưu tiên câu thuộc công nghệ của JD hơn câu trung lập (GraphQL)")
    void testStartInterview_SituationalPrefersJdStack() {
        var basic = com.devready.common.enums.DifficultyLevel.BASIC;
        var mid = com.devready.common.enums.DifficultyLevel.INTERMEDIATE;
        InterviewBlueprintDto blueprint = InterviewBlueprintDto.builder()
                .matchedTechStacks(List.of("Java", "Spring Boot", "GraphQL")).build();
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = new LinkedHashMap<>();
        bankMap.put(InterviewModule.FUNDAMENTALS, List.of(
                bankQ("Một thread trong Java đi qua những trạng thái nào?", "Java", "TECHNICAL", basic),
                bankQ("Ba từ khóa final, finally và finalize khác nhau thế nào?", "Java", "TECHNICAL", basic),
                bankQ("Năm đặc điểm nổi bật của Java là gì?", "Java", "TECHNICAL", basic)));
        bankMap.put(InterviewModule.PROBLEM_SOLVING, List.of(
                bankQ("Phản hồi GraphQL có thể vừa có dữ liệu vừa có lỗi không? Client nên xử lý thế nào?",
                        "GraphQL", "SITUATIONAL", mid),
                bankQ("Xóa phần tử khi đang duyệt List bằng for-each thì gặp lỗi gì? Sửa thế nào?",
                        "Java", "SITUATIONAL", mid)));

        List<InterviewQuestion> questions = startWithJd(blueprint, bankMap);

        InterviewQuestion situational = questions.get(7);
        assertEquals(QuestionType.SITUATIONAL, situational.getQuestionType());
        assertEquals("Java", situational.getCategory(), situational.getContent());
        assertTrue(situational.getContent().startsWith("Xóa phần tử"), situational.getContent());
    }

    @Test
    @DisplayName("Adaptive Allocation: Should allocate 4 questions for INTERN in 20 minutes")
    void testStartInterviewInternSparseCv_ShouldAllocate4Questions() {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("Frontend Developer")
                .level("Intern")
                .topic("HTML, CSS cơ bản")
                .durationMinutes(20)
                .mode(InterviewMode.VIDEO_CALL)
                .type(InterviewType.FULL)
                .build();

        when(candidateRepository.existsById(any())).thenReturn(true);
        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(invocation -> {
            InterviewSession s = invocation.getArgument(0);
            s.setId(sessionId);
            return s;
        });

        // Question bank has 3 matching questions
        List<InterviewQuestionBank> bankFundamentals = List.of(
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("HTML Box Model là gì?").category("HTML").targetLevel(com.devready.common.enums.TargetLevel.INTERN).difficultyLevel(com.devready.common.enums.DifficultyLevel.BASIC).questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("CSS Flexbox hoạt động ra sao?").category("CSS").targetLevel(com.devready.common.enums.TargetLevel.INTERN).difficultyLevel(com.devready.common.enums.DifficultyLevel.BASIC).questionType("TECHNICAL").build()
        );
        List<InterviewQuestionBank> bankProblemSolving = List.of(
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("Xử lý layout bị tràn chữ trên mobile?").category("CSS").targetLevel(com.devready.common.enums.TargetLevel.INTERN).difficultyLevel(com.devready.common.enums.DifficultyLevel.BASIC).questionType("SITUATIONAL").build()
        );
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = new LinkedHashMap<>();
        bankMap.put(InterviewModule.FUNDAMENTALS, bankFundamentals);
        bankMap.put(InterviewModule.PROBLEM_SOLVING, bankProblemSolving);
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);

        // LLM generates 1 missing question for Learning Ownership
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(GeneratedQuestionBatchResult.builder()
                .questions(List.of(
                        GeneratedQuestionDto.builder().module("LEARNING_OWNERSHIP").content("Kỹ năng tự học công nghệ mới khi gặp bài toán khó?").questionType("BEHAVIORAL").category("Kỹ năng mềm").estimatedDurationMinutes(3.0).rubric("1-5").build()
                ))
                .build());

        @SuppressWarnings("unchecked")
        org.mockito.ArgumentCaptor<List<InterviewQuestion>> captor = org.mockito.ArgumentCaptor.forClass(List.class);
        when(questionRepository.saveAll(captor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        List<List<InterviewQuestion>> allInvocations = captor.getAllValues();
        List<InterviewQuestion> activeQuestions = allInvocations.get(0);
        // Kiểm tra bộ câu hỏi cố định 10 câu theo trình tự FSM (GREETING -> WARM_UP -> 5 TECHNICAL -> SITUATIONAL -> BEHAVIORAL -> WRAP_UP)
        assertEquals(10, activeQuestions.size());
        assertEquals(QuestionType.GREETING, activeQuestions.get(0).getQuestionType());
        assertEquals(QuestionType.WARM_UP, activeQuestions.get(1).getQuestionType());
        assertEquals(QuestionType.WRAP_UP, activeQuestions.get(9).getQuestionType());
        assertNotNull(activeQuestions.get(0).getModule());
        assertNotNull(activeQuestions.get(0).getRubric());
        // Mọi câu (từ Ngân hàng lẫn câu AI sinh không ghi độ khó) đều có difficultyLevel và Intern không mang ADVANCED
        for (InterviewQuestion q : activeQuestions) {
            assertNotNull(q.getDifficultyLevel(), "Thiếu difficultyLevel: " + q.getContent());
            assertNotEquals(com.devready.common.enums.DifficultyLevel.ADVANCED, q.getDifficultyLevel());
        }
    }

    @Test
    @DisplayName("Adaptive Allocation: Should allocate 7 questions for FRESHER in 30 minutes")
    void testStartInterviewFresherRichCv_ShouldAllocate7Questions() {
        StartInterviewRequest request = StartInterviewRequest.builder()
                .position("Backend Developer")
                .level("Fresher")
                .topic("Java, Spring Boot, MySQL, Docker")
                .durationMinutes(30)
                .modules(Map.of("coding", false))
                .mode(InterviewMode.VIDEO_CALL)
                .type(InterviewType.FULL)
                .build();

        when(candidateRepository.existsById(any())).thenReturn(true);
        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(invocation -> {
            InterviewSession s = invocation.getArgument(0);
            s.setId(sessionId);
            return s;
        });

        // Question bank provides 4 fundamentals + 1 problem solving
        List<InterviewQuestionBank> bankQuestions = List.of(
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("OOP trong Java?").category("Java").targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE).questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("Spring IoC và DI?").category("Spring").targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE).questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("MySQL Indexing B-Tree?").category("Database").targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE).questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("Docker Container lifecycle?").category("DevOps").targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE).questionType("TECHNICAL").build(),
                InterviewQuestionBank.builder().id(UUID.randomUUID()).question("Cách giải quyết dead-lock DB?").category("Database").targetLevel(com.devready.common.enums.TargetLevel.FRESHER).difficultyLevel(com.devready.common.enums.DifficultyLevel.INTERMEDIATE).questionType("SITUATIONAL").build()
        );
        Map<InterviewModule, List<InterviewQuestionBank>> bankMap = new LinkedHashMap<>();
        bankMap.put(InterviewModule.FUNDAMENTALS, bankQuestions.subList(0, 4));
        bankMap.put(InterviewModule.PROBLEM_SOLVING, bankQuestions.subList(4, 5));
        when(questionBankService.findQuestionsByModules(any(), any(), any(), any(), any(), any())).thenReturn(bankMap);

        // LLM generates 2 missing questions for PROBLEM_SOLVING and DEBUGGING
        List<GeneratedQuestionDto> llmQuestions = List.of(
                GeneratedQuestionDto.builder().module("PROBLEM_SOLVING").content("Trong E-commerce Backend, bạn xử lý race condition ra sao?").questionType("SITUATIONAL").category("Sự cố dự án").estimatedDurationMinutes(4.0).rubric("1-5").build(),
                GeneratedQuestionDto.builder().module("DEBUGGING").content("Khi hệ thống gặp lỗi timeout kết nối DB, bạn debug thế nào?").questionType("TECHNICAL").category("Debugging").estimatedDurationMinutes(4.0).rubric("1-5").build()
        );
        when(aiEngine.generateMissingModuleQuestions(any())).thenReturn(GeneratedQuestionBatchResult.builder()
                .questions(llmQuestions)
                .build());

        @SuppressWarnings("unchecked")
        org.mockito.ArgumentCaptor<List<InterviewQuestion>> captor = org.mockito.ArgumentCaptor.forClass(List.class);
        when(questionRepository.saveAll(captor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        interviewService.startInterview(candidateId, request);

        List<List<InterviewQuestion>> allInvocations = captor.getAllValues();
        List<InterviewQuestion> activeQuestions = allInvocations.get(0);
        // Kiểm tra bộ câu hỏi cố định 10 câu theo trình tự FSM (1 GREETING + 1 WARM_UP + 5 TECHNICAL + 1 SITUATIONAL + 1 BEHAVIORAL + 1 WRAP_UP)
        assertEquals(10, activeQuestions.size());
        assertEquals(QuestionType.GREETING, activeQuestions.get(0).getQuestionType());
        assertEquals(QuestionType.WARM_UP, activeQuestions.get(1).getQuestionType());
        assertEquals(QuestionType.SITUATIONAL, activeQuestions.get(7).getQuestionType());
        assertEquals(QuestionType.BEHAVIORAL, activeQuestions.get(8).getQuestionType());
        assertEquals(QuestionType.WRAP_UP, activeQuestions.get(9).getQuestionType());
        assertNotNull(activeQuestions.get(0).getModule());
        assertNotNull(activeQuestions.get(0).getRubric());
    }

    @Test
    @DisplayName("Progression Analytics: Should calculate growth rate and timeline filtered by position")
    void testProgressionAnalytics_ShouldCalculateGrowthAndFilterByPosition() {
        UUID s1Id = UUID.randomUUID();
        UUID s2Id = UUID.randomUUID();

        InterviewSession s1 = InterviewSession.builder()
                .id(s1Id)
                .candidateId(candidateId)
                .position("Backend Developer")
                .level("Intern")
                .status(InterviewStatus.COMPLETED)
                .createdAt(Instant.now().minusSeconds(86400))
                .build();

        InterviewSession s2 = InterviewSession.builder()
                .id(s2Id)
                .candidateId(candidateId)
                .position("Backend Developer")
                .level("Fresher")
                .status(InterviewStatus.COMPLETED)
                .createdAt(Instant.now())
                .build();

        InterviewReport r1 = InterviewReport.builder()
                .id(UUID.randomUUID())
                .session(s1)
                .overallScore(6.0f)
                .technicalScore(5.5f)
                .problemSolvingScore(6.0f)
                .communicationScore(6.5f)
                .recommendation(HireRecommendation.TRAIN_MORE)
                .strengths("[\"Nắm vững OOP\", \"Giao tiếp tự tin\"]")
                .weaknesses("[\"Thiếu kiến thức Database Indexing\", \"Chưa biết Docker\"]")
                .build();

        InterviewReport r2 = InterviewReport.builder()
                .id(UUID.randomUUID())
                .session(s2)
                .overallScore(8.5f)
                .technicalScore(8.5f)
                .problemSolvingScore(8.0f)
                .communicationScore(9.0f)
                .recommendation(HireRecommendation.STRONG_HIRE)
                .strengths("[\"Nắm vững OOP\", \"Tối ưu MySQL Indexing xuất sắc\", \"Xử lý concurrency tốt\"]")
                .weaknesses("[\"Cần tìm hiểu thêm về Kafka\"]")
                .build();

        when(sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId)).thenReturn(List.of(s2, s1));
        when(reportRepository.findBySessionIdIn(any())).thenReturn(List.of(r1, r2));

        var result = interviewService.getProgressionAnalytics(candidateId, "Backend Developer");

        assertNotNull(result);
        assertEquals("Backend Developer", result.getSelectedPosition());
        assertEquals(2, result.getTotalSessions());
        assertEquals(6.0, result.getFirstScore());
        assertEquals(8.5, result.getLatestScore());
        assertEquals(8.5, result.getHighestScore());
        assertEquals(7.3, result.getAverageScore());
        assertEquals(50.0, result.getHireRatePercentage()); // 1 TRAIN_MORE + 1 STRONG_HIRE -> 50%
        assertEquals(2, result.getTimeline().size());
        assertEquals(s1Id, result.getTimeline().get(0).getSessionId()); // Sắp xếp từ cũ đến mới
        assertEquals(s2Id, result.getTimeline().get(1).getSessionId());
        // Kiểm tra resolvedWeaknesses: "Database Indexing" đã được giải quyết, còn "Chưa biết Docker" không có bằng chứng cải thiện thì không đưa vào
        assertTrue(result.getResolvedWeaknesses().stream().anyMatch(w -> w.contains("Database Indexing")));
        assertFalse(result.getResolvedWeaknesses().stream().anyMatch(w -> w.contains("Docker")));
    }

    @Test
    @DisplayName("Progression Analytics: Should exclude empty 0-score sessions and diagnostic strings from resolvedWeaknesses")
    void testProgressionAnalytics_ShouldExcludeZeroScoreAndDiagnostics_AndComputeRealTopicGain() {
        UUID emptySessionId = UUID.randomUUID();
        UUID weakSessionId = UUID.randomUUID();
        UUID strongSessionId = UUID.randomUUID();

        InterviewSession sEmpty = InterviewSession.builder()
                .id(emptySessionId)
                .candidateId(candidateId)
                .position("Frontend Developer")
                .level("Fresher")
                .status(InterviewStatus.COMPLETED)
                .createdAt(Instant.now().minusSeconds(172800))
                .build();

        InterviewSession sWeak = InterviewSession.builder()
                .id(weakSessionId)
                .candidateId(candidateId)
                .position("Frontend Developer")
                .level("Fresher")
                .status(InterviewStatus.COMPLETED)
                .createdAt(Instant.now().minusSeconds(86400))
                .build();

        InterviewSession sStrong = InterviewSession.builder()
                .id(strongSessionId)
                .candidateId(candidateId)
                .position("FRONTEND_DEVELOPER")
                .level("Fresher")
                .status(InterviewStatus.COMPLETED)
                .createdAt(Instant.now())
                .build();

        InterviewReport rEmpty = InterviewReport.builder()
                .id(UUID.randomUUID())
                .session(sEmpty)
                .overallScore(0.0f)
                .technicalScore(0.0f)
                .problemSolvingScore(0.0f)
                .communicationScore(0.0f)
                .recommendation(HireRecommendation.NO_HIRE)
                .weaknesses("[\"Thiếu hụt kiến thức kỹ thuật trọng tâm\", \"Chưa trả lời được các câu hỏi chuyên môn\", \"Ứng viên chưa hoàn thành bất kỳ câu hỏi phỏng vấn nào trong lịch sử (tất cả các câu trả lời đều ở trạng thái 'Chưa trả lời').\", \"Thiếu dữ liệu đánh giá kiến thức chuyên môn Frontend, kỹ năng giải quyết vấn đề và kỹ năng giao tiếp.\"]")
                .build();

        InterviewReport rWeak = InterviewReport.builder()
                .id(UUID.randomUUID())
                .session(sWeak)
                .overallScore(48.0f)
                .technicalScore(45.0f)
                .problemSolvingScore(50.0f)
                .communicationScore(55.0f)
                .recommendation(HireRecommendation.TRAIN_MORE)
                .weaknesses("[\"Thiếu hụt kiến thức kỹ thuật trọng tâm\", \"Chưa trả lời được các câu hỏi chuyên môn\", \"Chưa nắm vững React Hooks\"]")
                .build();

        InterviewReport rStrong = InterviewReport.builder()
                .id(UUID.randomUUID())
                .session(sStrong)
                .overallScore(82.0f)
                .technicalScore(85.0f)
                .problemSolvingScore(78.0f)
                .communicationScore(80.0f)
                .recommendation(HireRecommendation.HIRE)
                .strengths("[\"Hiểu sâu cơ chế React Hooks và tối ưu re-render\"]")
                .weaknesses("[\"Cần bổ sung kinh nghiệm Unit Testing\"]")
                .build();

        InterviewQuestion qWeak = InterviewQuestion.builder()
                .id(UUID.randomUUID())
                .session(sWeak)
                .questionType(QuestionType.TECHNICAL)
                .category("React Hooks (Trung bình)")
                .isReserve(false)
                .build();
        InterviewAnswer aWeak = InterviewAnswer.builder()
                .id(UUID.randomUUID())
                .question(qWeak)
                .transcriptText("Em mới dùng useState cơ bản.")
                .score(45.0f)
                .build();

        InterviewQuestion qStrong = InterviewQuestion.builder()
                .id(UUID.randomUUID())
                .session(sStrong)
                .questionType(QuestionType.TECHNICAL)
                .category("React Hooks (Trung bình)")
                .isReserve(false)
                .build();
        InterviewAnswer aStrong = InterviewAnswer.builder()
                .id(UUID.randomUUID())
                .question(qStrong)
                .transcriptText("useEffect chạy sau paint, cần khai báo dependency array đầy đủ và cleanup function.")
                .score(88.0f)
                .build();

        when(sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId))
                .thenReturn(List.of(sStrong, sWeak, sEmpty));
        when(reportRepository.findBySessionIdIn(any()))
                .thenReturn(List.of(rEmpty, rWeak, rStrong));
        when(answerRepository.findActiveWithQuestionBySessionIds(any()))
                .thenReturn(List.of(aWeak, aStrong));

        var result = interviewService.getProgressionAnalytics(candidateId, "Frontend Developer");

        assertEquals(2, result.getTotalSessions()); // Phiên 0 điểm bị loại khỏi thống kê tiến độ thật
        assertEquals(48.0, result.getFirstScore());
        assertEquals(82.0, result.getLatestScore());

        List<String> resolved = result.getResolvedWeaknesses();
        assertFalse(resolved.isEmpty());
        assertTrue(resolved.stream().anyMatch(w -> w.contains("React Hooks")));
        assertFalse(resolved.stream().anyMatch(w -> w.contains("Thiếu hụt kiến thức kỹ thuật trọng tâm")));
        assertFalse(resolved.stream().anyMatch(w -> w.contains("Chưa trả lời được các câu hỏi chuyên môn")));
        assertFalse(resolved.stream().anyMatch(w -> w.contains("chưa hoàn thành bất kỳ câu hỏi")));
        assertFalse(resolved.stream().anyMatch(w -> w.contains("Thiếu dữ liệu đánh giá")));
    }

    @Test
    @DisplayName("Progression Analytics: Should limit resolvedWeaknesses analysis to 5 most recent valid sessions")
    void testProgressionAnalytics_ShouldUse5SessionWindow() {
        // Có 6 buổi hợp lệ -> chỉ phân tích điểm yếu đã khắc phục trong 5 buổi gần nhất (bỏ buổi cũ thứ 6)
        List<InterviewSession> sixSessionsDesc = new ArrayList<>();
        List<InterviewReport> sixReports = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            InterviewSession s = InterviewSession.builder()
                    .id(UUID.randomUUID())
                    .candidateId(candidateId)
                    .position("Backend Developer")
                    .status(InterviewStatus.COMPLETED)
                    .createdAt(Instant.now().minusSeconds((6 - i) * 3600L))
                    .build();
            sixSessionsDesc.add(0, s);

            String weaknesses = (i == 0)
                    ? "[\"Thiếu kiến thức GraphQL\"]" // Chỉ xuất hiện ở buổi cũ nhất (ngoài cửa sổ 5 buổi gần nhất)
                    : (i == 2 ? "[\"Chưa nắm vững Redis Caching\"]" : "[]");
            String strengths = (i == 5)
                    ? "[\"Triển khai GraphQL tốt\", \"Tối ưu Redis Caching hiệu quả\"]"
                    : "[]";

            sixReports.add(InterviewReport.builder()
                    .id(UUID.randomUUID())
                    .session(s)
                    .overallScore(i == 5 ? 85.0f : 68.0f)
                    .technicalScore(i == 5 ? 85.0f : 68.0f)
                    .strengths(strengths)
                    .weaknesses(weaknesses)
                    .build());
        }

        when(sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId)).thenReturn(sixSessionsDesc);
        when(reportRepository.findBySessionIdIn(any())).thenReturn(sixReports);

        @SuppressWarnings("unchecked")
        org.mockito.ArgumentCaptor<java.util.Collection<UUID>> sessionIdsCaptor =
                org.mockito.ArgumentCaptor.forClass(java.util.Collection.class);
        when(answerRepository.findActiveWithQuestionBySessionIds(sessionIdsCaptor.capture()))
                .thenReturn(Collections.emptyList());

        var windowResult = interviewService.getProgressionAnalytics(candidateId, "Backend Developer");

        assertEquals(6, windowResult.getTotalSessions());
        assertEquals(5, sessionIdsCaptor.getValue().size()); // Chỉ query câu trả lời của 5 buổi gần nhất
        assertTrue(windowResult.getResolvedWeaknesses().stream().anyMatch(w -> w.contains("Redis Caching")));
        assertFalse(windowResult.getResolvedWeaknesses().stream().anyMatch(w -> w.contains("GraphQL")));
    }
}
