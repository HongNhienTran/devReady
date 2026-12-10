package com.devready.learning.quiz.service;

import com.devready.common.exception.BusinessException;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.dto.request.QuizFilterRequest;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.enums.QuizAttemptFilter;
import com.devready.learning.quiz.enums.QuizSortOption;
import com.devready.learning.quiz.enums.UserQuizStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import com.devready.learning.quiz.dto.response.QuizOptionResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.devready.learning.quiz.service.impl.QuizServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuizServiceImplTest {

    @Mock private QuizRepository quizRepository;
    @Mock private QuizQuestionRepository questionRepository;
    @Mock private QuizOptionRepository optionRepository;
    @Mock private QuizAttemptRepository attemptRepository;

    @InjectMocks
    private QuizServiceImpl service;

    private Quiz quiz;

    @BeforeEach
    void setUp() {
        quiz = Quiz.builder().id(1L).title("Java").isActive(true).totalQuestions(2).build();
    }

    private void stubQuestions() {
        QuizQuestion q = QuizQuestion.builder().id(10L).quizId(1L).content("Q")
                .answerSummary("secret").referencesUrl("http://ref").orderIndex(1).build();
        when(questionRepository.findByQuizIdOrderByOrderIndexAsc(1L)).thenReturn(List.of(q));
        when(optionRepository.findByQuestionIdInOrderByOrderIndexAsc(anyList()))
                .thenReturn(List.of(new QuizOption(1L, 10L, "A", true, 1, "because")));
    }

    @Test
    void getQuiz_forNonAdmin_hidesAnswers() {
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        stubQuestions();

        QuizResponse res = service.getQuiz(1L, false);
        QuizQuestionResponse q = res.getQuestions().get(0);
        QuizOptionResponse opt = q.getOptions().get(0);

        assertNull(q.getAnswerSummary());
        assertNull(q.getReferencesUrl());
        assertNull(opt.getIsCorrect());
        assertNull(opt.getExplanation());
    }

    @Test
    void getQuiz_forAdmin_includesAnswers() {
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        stubQuestions();

        QuizQuestionResponse q = service.getQuiz(1L, true).getQuestions().get(0);

        assertEquals("secret", q.getAnswerSummary());
        assertTrue(q.getOptions().get(0).getIsCorrect());
    }

    @Test
    void getQuiz_inactiveForNonAdmin_isNotFound() {
        quiz.setIsActive(false);
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));

        assertThrows(BusinessException.class, () -> service.getQuiz(1L, false));
    }

    @Test
    void deleteQuestion_recountsQuizTotalQuestions() {
        QuizQuestion q = QuizQuestion.builder().id(10L).quizId(1L).content("Q").build();
        when(questionRepository.findById(10L)).thenReturn(Optional.of(q));
        when(optionRepository.findByQuestionIdOrderByOrderIndexAsc(10L)).thenReturn(List.of());
        when(quizRepository.findById(1L)).thenReturn(Optional.of(quiz));
        when(questionRepository.countByQuizId(1L)).thenReturn(1L);

        service.deleteQuestion(10L);

        assertEquals(1, quiz.getTotalQuestions());
        verify(quizRepository).save(quiz);
    }

    // ---------- getQuizzes: lọc, sắp xếp & trạng thái làm bài ----------

    private static QuizAttempt attempt(Long quizId, AttemptStatus status, Float score) {
        QuizAttempt a = new QuizAttempt();
        a.setQuizId(quizId);
        a.setStatus(status);
        a.setScore(score);
        return a;
    }

    @Test
    @SuppressWarnings("unchecked")
    void getQuizzes_anonymous_doesNotQueryAttemptsAndLeavesStatusNull() {
        Pageable pageable = PageRequest.of(0, 10, QuizSortOption.NEWEST.toSort());
        Quiz q = Quiz.builder().id(1L).title("Java").topic("Java").level("BEGINNER")
                .durationMinutes(15).totalQuestions(10).passingScore(70).isActive(true).build();
        when(quizRepository.findAll(any(Specification.class), eq(pageable)))
                .thenReturn(new PageImpl<>(List.of(q), pageable, 1));

        Page<QuizResponse> page = service.getQuizzes(QuizFilterRequest.builder().search("java").build(), pageable);

        QuizResponse res = page.getContent().get(0);
        assertEquals("Java", res.getTitle());
        assertEquals("BEGINNER", res.getLevel());
        assertEquals(10, res.getTotalQuestions());
        assertEquals(15, res.getDurationMinutes());
        assertEquals(70, res.getPassingScore());
        assertNull(res.getUserAttemptStatus());
        assertNull(res.getBestScore());
        verifyNoInteractions(attemptRepository);
    }

    @Test
    @SuppressWarnings("unchecked")
    void getQuizzes_loggedIn_attachesStatusAndBestScorePerQuiz() {
        UUID uid = UUID.randomUUID();
        Pageable pageable = PageRequest.of(0, 10);
        Quiz passed = Quiz.builder().id(1L).title("A").passingScore(70).isActive(true).build();
        Quiz failed = Quiz.builder().id(2L).title("B").passingScore(70).isActive(true).build();
        Quiz inProgress = Quiz.builder().id(3L).title("C").passingScore(70).isActive(true).build();
        Quiz untouched = Quiz.builder().id(4L).title("D").passingScore(70).isActive(true).build();
        when(quizRepository.findAll(any(Specification.class), eq(pageable)))
                .thenReturn(new PageImpl<>(List.of(passed, failed, inProgress, untouched), pageable, 4));
        when(attemptRepository.findByCandidateIdAndQuizIdIn(eq(uid), anyList())).thenReturn(List.of(
                attempt(1L, AttemptStatus.COMPLETED, 40f),
                attempt(1L, AttemptStatus.COMPLETED, 85f),
                attempt(2L, AttemptStatus.COMPLETED, 50f),
                attempt(2L, AttemptStatus.IN_PROGRESS, null),
                attempt(3L, AttemptStatus.IN_PROGRESS, null)));

        List<QuizResponse> list = service.getQuizzes(
                QuizFilterRequest.builder().candidateId(uid).build(), pageable).getContent();

        assertEquals(UserQuizStatus.PASSED, list.get(0).getUserAttemptStatus());
        assertEquals(85f, list.get(0).getBestScore());
        assertEquals(UserQuizStatus.FAILED, list.get(1).getUserAttemptStatus());
        assertEquals(50f, list.get(1).getBestScore());
        assertEquals(UserQuizStatus.IN_PROGRESS, list.get(2).getUserAttemptStatus());
        assertNull(list.get(2).getBestScore());
        assertEquals(UserQuizStatus.NOT_ATTEMPTED, list.get(3).getUserAttemptStatus());
    }

    @Test
    void sortOption_mapsParamsToServerSort_withStableTieBreaker() {
        assertEquals(QuizSortOption.NEWEST, QuizSortOption.fromParam(null));
        assertEquals(QuizSortOption.NEWEST, QuizSortOption.fromParam("unknown"));
        assertEquals(QuizSortOption.DURATION_ASC, QuizSortOption.fromParam("duration_asc"));
        assertEquals(QuizSortOption.QUESTIONS_DESC, QuizSortOption.fromParam("questions_desc"));
        assertEquals(QuizSortOption.TITLE_ASC, QuizSortOption.fromParam("title_asc"));

        Sort newest = QuizSortOption.NEWEST.toSort();
        assertEquals(Sort.Direction.DESC, newest.getOrderFor("createdAt").getDirection());

        Sort duration = QuizSortOption.DURATION_ASC.toSort();
        assertEquals("durationMinutes", duration.iterator().next().getProperty());
        assertEquals(Sort.Direction.ASC, duration.getOrderFor("durationMinutes").getDirection());
        assertNotNull(duration.getOrderFor("id"));

        assertEquals(Sort.Direction.DESC, QuizSortOption.QUESTIONS_DESC.toSort().getOrderFor("totalQuestions").getDirection());
        assertTrue(QuizSortOption.TITLE_ASC.toSort().getOrderFor("title").isIgnoreCase());
    }

    @Test
    void attemptFilter_parsesParamCaseInsensitivelyAndDefaultsToAll() {
        assertEquals(QuizAttemptFilter.ALL, QuizAttemptFilter.fromParam(null));
        assertEquals(QuizAttemptFilter.ALL, QuizAttemptFilter.fromParam("bogus"));
        assertEquals(QuizAttemptFilter.PASSED, QuizAttemptFilter.fromParam("passed"));
        assertEquals(QuizAttemptFilter.NOT_ATTEMPTED, QuizAttemptFilter.fromParam("NOT_ATTEMPTED"));
    }
}
