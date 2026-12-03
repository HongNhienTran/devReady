package com.devready.learning.quiz.service;

import com.devready.learning.quiz.dto.request.QuizFilterRequest;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.QuizQuestionRequestDto;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface QuizService {
    /**
     * Lấy danh sách Quiz đang hoạt động theo bộ lọc; pageable mang theo Sort (xem QuizSortOption).
     * Nếu filter.candidateId != null, mỗi phần tử được gắn userAttemptStatus và bestScore.
     */
    Page<QuizResponse> getQuizzes(QuizFilterRequest filter, Pageable pageable);

    /**
     * @param includeAnswers true (chỉ ADMIN): trả kèm isCorrect, explanation, answerSummary, referencesUrl
     *                       và cho phép xem đề đã ngừng hoạt động.
     */
    QuizResponse getQuiz(Long quizId, boolean includeAnswers);

    QuizResponse createQuiz(CreateQuizRequest request);

    QuizResponse updateQuiz(Long quizId, UpdateQuizRequest request);

    List<String> getDistinctTopics();

    List<String> getDistinctLevels();

    void deleteQuiz(Long quizId);

    QuizQuestionResponse updateQuestion(Long questionId, QuizQuestionRequestDto request);

    void deleteQuestion(Long questionId);
}