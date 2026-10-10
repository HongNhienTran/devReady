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
import com.devready.interview.service.InterviewQuestionBankService;
import com.devready.interview.service.InterviewStateMachine;
import com.devready.interview.service.InterviewStreamingService;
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
import java.util.List;
import java.util.Optional;
import java.util.UUID;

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
    private InterviewAiEngine aiEngine;
    @Spy
    private InterviewStateMachine stateMachine = new InterviewStateMachine();
    @Mock
    private InterviewStreamingService streamingService;
    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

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
                .level("Junior")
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
                .level("Junior")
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
                GeneratedQuestionDto.builder().orderIndex(1).content("Q1").questionType("WARM_UP").build(),
                GeneratedQuestionDto.builder().orderIndex(2).content("Q2").questionType("TECHNICAL").build(),
                GeneratedQuestionDto.builder().orderIndex(3).content("Q3").questionType("TECHNICAL").build(),
                GeneratedQuestionDto.builder().orderIndex(4).content("Q4").questionType("SITUATIONAL").build(),
                GeneratedQuestionDto.builder().orderIndex(5).content("Q5").questionType("BEHAVIORAL").build()
        );
        when(aiEngine.generateInitialQuestions(any(), any(), any(), any())).thenReturn(mockGenerated);
        when(questionRepository.saveAll(anyList())).thenReturn(List.of(testQuestion));

        InterviewSessionResponse response = interviewService.startInterview(candidateId, request);

        assertNotNull(response);
        assertEquals("Backend Developer", response.getPosition());
        assertEquals(InterviewStatus.IN_PROGRESS, response.getStatus());
        verify(sessionRepository, times(1)).save(any());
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
                .confidenceScore(90.0f)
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
        assertEquals(89.2f, response.getOverallScore());
        assertEquals(HireRecommendation.STRONG_HIRE, response.getRecommendation());
        assertEquals(InterviewStatus.COMPLETED, testSession.getStatus());
        verify(streamingService, times(1)).completeStream(sessionId);
    }
}
