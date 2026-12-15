package com.devready.learning.quiz.service;

import com.devready.common.exception.BusinessException;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.progress.repository.LearningProgressRepository;
import com.devready.learning.quiz.dto.request.QuizAnswerRequest;
import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;
import com.devready.learning.quiz.dto.response.WrongQuizQuestionResponse;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.entity.QuizAttemptAnswer;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.enums.QuizMode;
import com.devready.learning.quiz.repository.QuizAttemptAnswerRepository;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.devready.learning.quiz.service.impl.QuizAttemptServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuizAttemptServiceImplTest {

    @Mock private QuizRepository quizRepository;
    @Mock private QuizAttemptRepository attemptRepository;
    @Mock private QuizAttemptAnswerRepository answerRepository;
    @Mock private QuizQuestionRepository questionRepository;
    @Mock private QuizOptionRepository optionRepository;
    @Mock private LearningProgressRepository learningProgressRepository;

    @InjectMocks
    private QuizAttemptServiceImpl service;

    private UUID candidateId;
    private Quiz quiz;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
        quiz = Quiz.builder().id(1L).title("Java Core").durationMinutes(10).passingScore(70).isActive(true).build();
    }

    private QuizAttempt attempt(QuizMode mode, AttemptStatus status, Instant startedAt) {
        return new QuizAttempt(100L, candidateId, quiz.getId(), mode, null, 0, 2, 0,
                startedAt, null, status, 0, startedAt);
    }

    private QuizQuestion question(Long id, Long quizId) {
        return QuizQuestion.builder().id(id).quizId(quizId).content("Q" + id).answerSummary("secret").orderIndex(id.intValue()).build();
    }

    @Test
    void startAttempt_inactiveQuiz_isRejected() {
        quiz.setIsActive(false);
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));

        assertThrows(BusinessException.class, () -> service.startAttempt(candidateId, 1L, QuizMode.EXAM));
        verify(attemptRepository, never()).save(any());
    }

    @Test
    void getAttemptResult_inProgressAttempt_isRejected() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.IN_PROGRESS, Instant.now());
        when(attemptRepository.findByIdAndCandidateId(100L, candidateId)).thenReturn(Optional.of(a));

        assertThrows(BusinessException.class, () -> service.getAttemptResult(candidateId, 100L));
        verifyNoInteractions(optionRepository);
    }

    @Test
    void saveAnswer_questionFromAnotherQuiz_isRejectedEvenWithoutOption() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.IN_PROGRESS, Instant.now());
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        when(questionRepository.findById(55L)).thenReturn(Optional.of(question(55L, 999L)));

        QuizAnswerRequest req = new QuizAnswerRequest(55L, null, 0);
        assertThrows(BusinessException.class, () -> service.saveAnswer(candidateId, 100L, req));
        verify(answerRepository, never()).save(any());
    }

    @Test
    void saveAnswer_examTimeExceeded_isRejected() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.IN_PROGRESS, Instant.now().minusSeconds(10 * 60 + 60));
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));

        QuizAnswerRequest req = new QuizAnswerRequest(10L, null, 0);
        assertThrows(BusinessException.class, () -> service.saveAnswer(candidateId, 100L, req));
        verify(answerRepository, never()).save(any());
    }

    @Test
    void saveAnswer_examMode_persistsAnswerWithoutRevealingCorrectness() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.IN_PROGRESS, Instant.now());
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        when(questionRepository.findById(10L)).thenReturn(Optional.of(question(10L, 1L)));
        when(answerRepository.findByAttemptIdAndQuestionId(100L, 10L)).thenReturn(Optional.empty());

        QuizAttemptResponse.SavedAnswerItem item =
                service.saveAnswer(candidateId, 100L, new QuizAnswerRequest(10L, null, 0));

        assertEquals(10L, item.getQuestionId());
        assertNull(item.getIsCorrect());
        verify(answerRepository).save(argThat(ans -> ans.getQuestionId().equals(10L) && ans.getAttemptId().equals(100L)));
    }

    @Test
    void submitAttempt_abandoned_isRejected() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.ABANDONED, Instant.now());
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));

        assertThrows(BusinessException.class, () -> service.submitAttempt(candidateId, 100L, null));
        verifyNoInteractions(learningProgressRepository);
    }

    @Test
    void submitAttempt_alreadyCompleted_doesNotCountProgressAgain() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.COMPLETED, Instant.now().minusSeconds(60));
        a.setScore(50f);
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        when(questionRepository.findByQuizIdOrderByOrderIndexAsc(1L)).thenReturn(List.of());
        when(answerRepository.findByAttemptId(100L)).thenReturn(List.of());

        QuizResultResponse res = service.submitAttempt(candidateId, 100L, null);

        assertEquals(50f, res.getScore());
        verifyNoInteractions(learningProgressRepository);
        verify(attemptRepository, never()).save(any());
    }

    @Test
    void submitAttempt_gradesWithNullIsCorrectAndMultipleCorrect_andUsesServerTime() {
        Instant startedAt = Instant.now().minusSeconds(120);
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.IN_PROGRESS, startedAt);
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        when(questionRepository.findByQuizIdOrderByOrderIndexAsc(1L))
                .thenReturn(List.of(question(10L, 1L), question(20L, 1L)));

        QuizOption q1Null = new QuizOption(1L, 10L, "A", false, 1, null);
        q1Null.setIsCorrect(null); // dữ liệu bẩn: không được gây NPE
        QuizOption q1Right = new QuizOption(2L, 10L, "B", true, 2, null);
        QuizOption q2RightA = new QuizOption(3L, 20L, "C", true, 1, null);
        QuizOption q2RightB = new QuizOption(4L, 20L, "D", true, 2, null);
        when(optionRepository.findByQuestionIdInOrderByOrderIndexAsc(anyList()))
                .thenReturn(List.of(q1Null, q1Right, q2RightA, q2RightB));

        // Q10 chọn sai; Q20 chọn đáp án đúng thứ hai (đề nhiều đáp án đúng)
        when(answerRepository.findByAttemptId(100L)).thenReturn(List.of(
                new QuizAttemptAnswer(1L, 100L, 10L, 1L, null, null),
                new QuizAttemptAnswer(2L, 100L, 20L, 4L, null, null)));
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.empty());

        SubmitQuizRequest req = new SubmitQuizRequest(null, 1); // client khai man 1 giây
        QuizResultResponse res = service.submitAttempt(candidateId, 100L, req);

        assertEquals(1, res.getTotalCorrect());
        assertEquals(50f, res.getScore());
        assertTrue(res.getDurationSeconds() >= 119, "Thời gian phải tính từ server");
        assertEquals(AttemptStatus.COMPLETED, a.getStatus());
        verify(learningProgressRepository, times(1)).save(any());
    }

    @Test
    void submitAttempt_examOverdue_ignoresLateAnswersAndCapsDuration() {
        QuizAttempt a = attempt(QuizMode.EXAM, AttemptStatus.IN_PROGRESS, Instant.now().minusSeconds(3600));
        when(attemptRepository.findByIdAndCandidateIdForUpdate(100L, candidateId)).thenReturn(Optional.of(a));
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        when(questionRepository.findByQuizIdOrderByOrderIndexAsc(1L)).thenReturn(List.of());
        when(answerRepository.findByAttemptId(100L)).thenReturn(List.of());
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.empty());

        SubmitQuizRequest req = new SubmitQuizRequest(List.of(new QuizAnswerRequest(10L, 2L, 0)), 30);
        QuizResultResponse res = service.submitAttempt(candidateId, 100L, req);

        assertEquals(600, res.getDurationSeconds());
        verify(questionRepository, never()).findById(any());
        verify(answerRepository, never()).save(any());
    }

    @Test
    void getWrongQuestions_skipsQuestionsAnsweredCorrectlyMostRecently_andCapsAt20() {
        Instant now = Instant.now();
        QuizAttempt newer = attempt(QuizMode.EXAM, AttemptStatus.COMPLETED, now.minusSeconds(100));
        newer.setId(2L);
        newer.setSubmittedAt(now.minusSeconds(50));
        QuizAttempt older = attempt(QuizMode.EXAM, AttemptStatus.COMPLETED, now.minusSeconds(1000));
        older.setId(1L);
        older.setSubmittedAt(now.minusSeconds(900));
        when(attemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId)).thenReturn(List.of(older, newer));

        // Lần mới nhất: câu 1 đúng; lần cũ: câu 1 sai + 25 câu sai khác
        when(answerRepository.findByAttemptId(2L)).thenReturn(List.of(
                new QuizAttemptAnswer(1L, 2L, 1L, 11L, null, true)));
        List<QuizAttemptAnswer> olderAnswers = new ArrayList<>();
        olderAnswers.add(new QuizAttemptAnswer(2L, 1L, 1L, 12L, null, false));
        for (long q = 100; q < 125; q++) {
            olderAnswers.add(new QuizAttemptAnswer(q, 1L, q, null, null, false));
        }
        when(answerRepository.findByAttemptId(1L)).thenReturn(olderAnswers);

        when(questionRepository.findAllById(anyList())).thenAnswer(inv -> {
            List<Long> ids = inv.getArgument(0);
            return ids.stream().map(id -> question(id, 1L)).toList();
        });
        when(optionRepository.findByQuestionIdInOrderByOrderIndexAsc(anyList())).thenReturn(List.of());
        when(quizRepository.findAllById(any())).thenReturn(List.of(quiz));

        List<WrongQuizQuestionResponse> result = service.getWrongQuestions(candidateId);

        assertEquals(20, result.size());
        assertTrue(result.stream().noneMatch(r -> r.getQuestionId() == 1L));
    }
    @Test
    void getMyHistory_withQuizId_queriesOnlyThatQuiz() {
        QuizAttempt completed = attempt(QuizMode.EXAM, AttemptStatus.COMPLETED, Instant.now());
        completed.setScore(80f);
        when(attemptRepository.findByCandidateIdAndQuizIdOrderByStartedAtDesc(candidateId, 1L))
                .thenReturn(List.of(completed));
        when(quizRepository.findAllById(List.of(1L))).thenReturn(List.of(quiz));

        var history = service.getMyHistory(candidateId, 1L);

        assertEquals(1, history.size());
        assertEquals(1L, history.get(0).getQuizId());
        assertEquals("Java Core", history.get(0).getQuizTitle());
        assertTrue(history.get(0).getIsPassed());
        verify(attemptRepository, never()).findByCandidateIdOrderByStartedAtDesc(any());
    }

    @Test
    void getMyHistory_withoutQuizId_returnsFullHistory() {
        when(attemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId)).thenReturn(List.of());

        var history = service.getMyHistory(candidateId, null);

        assertTrue(history.isEmpty());
        verify(attemptRepository, never()).findByCandidateIdAndQuizIdOrderByStartedAtDesc(any(), any());
        verify(quizRepository, never()).findAllById(any());
    }
}
