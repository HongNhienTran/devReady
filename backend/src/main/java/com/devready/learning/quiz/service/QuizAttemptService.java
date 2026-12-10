package com.devready.learning.quiz.service;

import com.devready.learning.quiz.enums.QuizMode;
import com.devready.learning.quiz.dto.request.QuizAnswerRequest;
import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptHistoryResponse;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;
import com.devready.learning.quiz.dto.response.WrongQuizQuestionResponse;

import java.util.List;
import java.util.UUID;

public interface QuizAttemptService {
    QuizAttemptResponse startAttempt(UUID candidateId, Long quizId, QuizMode mode);

    QuizAttemptResponse.SavedAnswerItem saveAnswer(UUID candidateId, Long attemptId, QuizAnswerRequest request);

    QuizResultResponse submitAttempt(UUID candidateId, Long attemptId, SubmitQuizRequest request);

    QuizResultResponse getAttemptResult(UUID candidateId, Long attemptId);

    List<QuizAttemptHistoryResponse> getMyHistory(UUID candidateId);

    List<WrongQuizQuestionResponse> getWrongQuestions(UUID candidateId);
}