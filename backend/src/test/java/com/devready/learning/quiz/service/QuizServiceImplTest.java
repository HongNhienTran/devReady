package com.devready.learning.quiz.service;

import com.devready.common.exception.BusinessException;
import com.devready.learning.quiz.dto.response.QuizOptionResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuizServiceImplTest {

    @Mock private QuizRepository quizRepository;
    @Mock private QuizQuestionRepository questionRepository;
    @Mock private QuizOptionRepository optionRepository;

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
}
