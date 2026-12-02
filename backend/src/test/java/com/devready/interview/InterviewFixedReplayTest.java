package com.devready.interview;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.service.AiService;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.exception.BusinessException;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.entity.InterviewAnswer;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.*;
import com.devready.interview.repository.InterviewAnswerRepository;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.interview.service.*;
import com.devready.interview.service.impl.ContextualTransitionServiceImpl;
import com.devready.interview.service.impl.InterviewServiceImpl;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.devready.resume.service.ResumeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Phỏng vấn lại một phiên với bộ câu hỏi cố định (Fixed Replay). */
@ExtendWith(MockitoExtension.class)
class InterviewFixedReplayTest {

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

    @InjectMocks
    private InterviewServiceImpl interviewService;

    private static final String SAMPLE = "Lời giải mẫu chi tiết, đủ dài để không bị xem là placeholder mặc định.";

    private InterviewQuestion question(InterviewSession s, int order, String content, QuestionType type,
                                       DifficultyLevel diff, boolean reserve) {
        return InterviewQuestion.builder()
                .id(UUID.randomUUID()).session(s).content(content)
                .questionType(type).module("FUNDAMENTALS").competency("Spring Core")
                .category("Spring Boot").difficultyLevel(diff).orderIndex(order)
                .isFollowUp(false).isReserve(reserve)
                .expectedKeywords("Bean, Context").sampleAnswer(SAMPLE)
                .rubric("Rubric " + order).estimatedDurationMinutes(3.0)
                .build();
    }

    @Test
    @DisplayName("replayInterviewSession: tạo phiên mới cố định, clone đủ câu active đúng thứ tự, bỏ reserve & câu trả lời")
    void replay_clonesActiveQuestionsIntoNewFixedSession() {
        UUID candidateId = UUID.randomUUID();
        UUID oldId = UUID.randomUUID();
        UUID newId = UUID.randomUUID();
        UUID cvId = UUID.randomUUID();

        InterviewSession source = InterviewSession.builder()
                .id(oldId).candidateId(candidateId).cvId(cvId)
                .mode(InterviewMode.TEXT_CHAT).type(InterviewType.FULL)
                .status(InterviewStatus.COMPLETED).currentStage(InterviewStage.WRAP_UP)
                .currentQuestionIndex(3).position("Backend Developer").level("Fresher")
                .topic("Spring Boot").durationMinutes(45)
                .activeModules("[\"FUNDAMENTALS\"]").unassessedCompetencies("[\"Docker\"]")
                .startedAt(Instant.now().minusSeconds(3600)).endedAt(Instant.now())
                .questions(new ArrayList<>())
                .build();

        InterviewQuestion q1 = question(source, 1, "Giới thiệu bản thân", QuestionType.WARM_UP, null, false);
        InterviewQuestion q2 = question(source, 2, "Spring Bean là gì?", QuestionType.TECHNICAL, DifficultyLevel.BASIC, false);
        InterviewQuestion q3 = question(source, 3, "Transaction propagation?", QuestionType.TECHNICAL, DifficultyLevel.ADVANCED, false);
        q2.getAnswers().add(InterviewAnswer.builder().id(UUID.randomUUID()).question(q2).transcriptText("Câu trả lời cũ").score(90f).build());

        when(sessionRepository.findByIdAndCandidateId(oldId, candidateId)).thenReturn(Optional.of(source));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(oldId)).thenReturn(List.of(q1, q2, q3));
        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(inv -> {
            InterviewSession s = inv.getArgument(0);
            s.setId(newId);
            return s;
        });
        when(questionRepository.saveAll(anyList())).thenAnswer(inv -> {
            List<InterviewQuestion> list = inv.getArgument(0);
            list.forEach(q -> q.setId(UUID.randomUUID()));
            return list;
        });

        InterviewSessionResponse response = interviewService.replayInterviewSession(candidateId, oldId);

        ArgumentCaptor<InterviewSession> sessionCaptor = ArgumentCaptor.forClass(InterviewSession.class);
        verify(sessionRepository).save(sessionCaptor.capture());
        InterviewSession replay = sessionCaptor.getValue();

        assertNotSame(source, replay);
        assertEquals(newId, response.getId());
        assertNotEquals(oldId, response.getId());
        assertTrue(replay.isFixedQuestions());
        assertEquals(oldId, replay.getSourceSessionId());
        assertEquals(InterviewStatus.IN_PROGRESS, replay.getStatus());
        assertEquals(InterviewStage.WARM_UP, replay.getCurrentStage());
        assertEquals(0, replay.getCurrentQuestionIndex());
        assertNotNull(replay.getStartedAt());
        assertNull(replay.getEndedAt());
        assertEquals(candidateId, replay.getCandidateId());
        assertEquals(cvId, replay.getCvId());
        assertEquals(InterviewMode.TEXT_CHAT, replay.getMode());
        assertEquals("Backend Developer", replay.getPosition());
        assertEquals("Fresher", replay.getLevel());
        assertEquals("Spring Boot", replay.getTopic());
        assertEquals(45, replay.getDurationMinutes());
        assertEquals("[\"FUNDAMENTALS\"]", replay.getActiveModules());
        assertEquals("[\"Docker\"]", replay.getUnassessedCompetencies());

        // Không lấy câu reserve của phiên gốc
        verify(questionRepository, never()).findBySessionIdOrderByOrderIndexAsc(oldId);
        verify(questionRepository, never()).findReserveBySessionIdAndCategory(any(), any());

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<InterviewQuestion>> qCaptor = ArgumentCaptor.forClass(List.class);
        verify(questionRepository).saveAll(qCaptor.capture());
        List<InterviewQuestion> cloned = qCaptor.getValue();

        assertEquals(3, cloned.size());
        List<InterviewQuestion> originals = List.of(q1, q2, q3);
        for (int i = 0; i < cloned.size(); i++) {
            InterviewQuestion c = cloned.get(i);
            InterviewQuestion o = originals.get(i);
            assertNotEquals(o.getId(), c.getId());
            assertSame(replay, c.getSession());
            assertEquals(o.getOrderIndex(), c.getOrderIndex());
            assertEquals(o.getContent(), c.getContent());
            assertEquals(o.getQuestionType(), c.getQuestionType());
            assertEquals(o.getModule(), c.getModule());
            assertEquals(o.getCompetency(), c.getCompetency());
            assertEquals(o.getCategory(), c.getCategory());
            assertEquals(o.getDifficultyLevel(), c.getDifficultyLevel());
            assertEquals(o.getExpectedKeywords(), c.getExpectedKeywords());
            assertEquals(o.getSampleAnswer(), c.getSampleAnswer());
            assertEquals(o.getRubric(), c.getRubric());
            assertEquals(o.getEstimatedDurationMinutes(), c.getEstimatedDurationMinutes());
            assertFalse(c.getIsReserve());
            assertNull(c.getParentQuestionId());
            assertTrue(c.getAnswers().isEmpty(), "Không được clone câu trả lời cũ");
        }

        verify(answerRepository, never()).save(any());
        verify(answerRepository, never()).saveAll(any());
        assertEquals(3, response.getTotalQuestions());
        assertTrue(response.getQuestions().stream().allMatch(q -> q.getAnswer() == null));
    }

    @Test
    @DisplayName("replayInterviewSession: phiên không thuộc ứng viên thì báo không tìm thấy")
    void replay_sessionNotFound() {
        UUID candidateId = UUID.randomUUID();
        UUID oldId = UUID.randomUUID();
        when(sessionRepository.findByIdAndCandidateId(oldId, candidateId)).thenReturn(Optional.empty());

        assertThrows(BusinessException.class, () -> interviewService.replayInterviewSession(candidateId, oldId));
        verify(sessionRepository, never()).save(any());
    }

    @Test
    @DisplayName("replayInterviewSession: phiên gốc không có câu hỏi thì từ chối, không tạo phiên mới")
    void replay_noQuestions() {
        UUID candidateId = UUID.randomUUID();
        UUID oldId = UUID.randomUUID();
        InterviewSession source = InterviewSession.builder().id(oldId).candidateId(candidateId)
                .position("Backend Developer").level("Fresher")
                .status(InterviewStatus.COMPLETED).build();
        when(sessionRepository.findByIdAndCandidateId(oldId, candidateId)).thenReturn(Optional.of(source));
        when(questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(oldId)).thenReturn(List.of());

        BusinessException ex = assertThrows(BusinessException.class,
                () -> interviewService.replayInterviewSession(candidateId, oldId));
        assertTrue(ex.getMessage().contains("không có câu hỏi"));
        verify(sessionRepository, never()).save(any());
    }

    @Test
    @DisplayName("replayInterviewSession: phiên gốc chưa hoàn thành thì từ chối, không tạo phiên mới")
    void replay_sourceNotCompleted() {
        UUID candidateId = UUID.randomUUID();
        UUID oldId = UUID.randomUUID();
        InterviewSession source = InterviewSession.builder().id(oldId).candidateId(candidateId)
                .position("Backend Developer").level("Fresher")
                .status(InterviewStatus.IN_PROGRESS).build();
        when(sessionRepository.findByIdAndCandidateId(oldId, candidateId)).thenReturn(Optional.of(source));

        BusinessException ex = assertThrows(BusinessException.class,
                () -> interviewService.replayInterviewSession(candidateId, oldId));
        assertTrue(ex.getMessage().contains("đã hoàn thành"));
        verify(questionRepository, never()).findActiveBySessionIdOrderByOrderIndexAsc(any());
        verify(sessionRepository, never()).save(any());
    }

    @ParameterizedTest(name = "điểm {0}")
    @ValueSource(floats = {92.0f, 85.0f, 55.0f})
    @DisplayName("submitAnswer trên phiên cố định: câu TECHNICAL kế tiếp giữ nguyên nội dung & độ khó")
    void submitAnswer_fixedSession_neverSwapsNextTechnicalQuestion(float score) {
        UUID candidateId = UUID.randomUUID();
        InterviewSession s = InterviewSession.builder()
                .id(UUID.randomUUID()).candidateId(candidateId)
                .position("Backend Developer").level("Fresher")
                .mode(InterviewMode.TEXT_CHAT).status(InterviewStatus.IN_PROGRESS)
                .currentStage(InterviewStage.TECHNICAL_CORE).currentQuestionIndex(0)
                .fixedQuestions(true).sourceSessionId(UUID.randomUUID())
                .questions(new ArrayList<>())
                .build();
        InterviewQuestion q1 = question(s, 1, "Câu kỹ thuật 1", QuestionType.TECHNICAL, DifficultyLevel.BASIC, false);
        InterviewQuestion q2 = question(s, 2, "Câu kỹ thuật 2 giữ nguyên", QuestionType.TECHNICAL, DifficultyLevel.INTERMEDIATE, false);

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
                        .score(score).feedback("Nhận xét").suggestedAnswer("Đáp án").hasFollowUp(false).build());

        interviewService.submitAnswer(candidateId, s.getId(), SubmitAnswerRequest.builder()
                .questionId(q1.getId())
                .answerText("Câu trả lời của ứng viên về Spring Boot và kiến trúc ứng dụng.")
                .durationSeconds(40)
                .build());

        // Vẫn chấm điểm và lưu đáp án như bình thường
        verify(answerRepository, atLeastOnce()).save(argThat(a -> a.getScore() != null && a.getScore() == score));

        // Câu kế tiếp giữ nguyên 100%
        assertEquals("Câu kỹ thuật 2 giữ nguyên", q2.getContent());
        assertEquals(DifficultyLevel.INTERMEDIATE, q2.getDifficultyLevel());
        assertEquals("Spring Boot", q2.getCategory());
        assertEquals(SAMPLE, q2.getSampleAnswer());
        verify(questionRepository, never()).save(q2);
        verify(questionRepository, never()).findReserveBySessionIdAndCategory(any(), any());
        verify(questionBankService, never()).findReplacementQuestion(any(), any(), anyList(), any(), any(), any(), anySet());
        verify(streamingService, never()).sendEvent(eq(s.getId()), eq("QUESTION_ADAPTED"), any());
    }
}
