package com.devready.learning.quiz.service;

import com.devready.common.enums.Position;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.QuizQuestionRequestDto;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface QuizService {
    Page<QuizResponse> getQuizzes(Position targetPosition, String topic, String level, String search, Pageable pageable);

    /**
     * @param includeAnswers true (chỉ ADMIN): trả kèm isCorrect, explanation, answerSummary, referencesUrl
     *                       và cho phép xem đề đã ngừng hoạt động.
     */
    QuizResponse getQuiz(Long quizId, boolean includeAnswers);

    QuizResponse createQuiz(CreateQuizRequest request);

    QuizResponse updateQuiz(Long quizId, UpdateQuizRequest request);

    List<String> getDistinctTopics();

    void deleteQuiz(Long quizId);

    QuizQuestionResponse updateQuestion(Long questionId, QuizQuestionRequestDto request);

    void deleteQuestion(Long questionId);
}