package com.devready.learning.quiz.service;

import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface QuizService {
    Page<QuizResponse> getQuizzes(Pageable pageable);

    QuizResponse getQuiz(UUID quizId);

    QuizResponse createQuiz(CreateQuizRequest request);

    QuizResponse updateQuiz(UUID quizId, UpdateQuizRequest request);

    List<String> getDistinctTopics();
}