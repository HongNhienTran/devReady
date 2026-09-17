package com.devready.learning.quiz.service;

import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptHistoryResponse;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;

import java.util.List;
import java.util.UUID;

public interface QuizAttemptService {
    QuizAttemptResponse startAttempt(UUID candidateId, UUID quizId);

    QuizResultResponse submitAttempt(UUID candidateId, UUID attemptId, SubmitQuizRequest request);

    List<QuizAttemptHistoryResponse> getMyHistory(UUID candidateId);
}