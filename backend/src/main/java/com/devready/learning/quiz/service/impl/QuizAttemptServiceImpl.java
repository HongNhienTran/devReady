package com.devready.learning.quiz.service.impl;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.dto.request.QuizAnswerRequest;
import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.entity.QuizAttemptAnswer;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizAttemptAnswerRepository;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.service.QuizAttemptService;
import com.devready.learning.quiz.service.QuizService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QuizAttemptServiceImpl implements QuizAttemptService {

    private final QuizService quizService;
    private final QuizAttemptRepository attemptRepository;
    private final QuizAttemptAnswerRepository answerRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;

    @Override
    @Transactional
    public QuizAttemptResponse startAttempt(UUID candidateId, UUID quizId) {
        QuizResponse quiz = quizService.getQuiz(quizId);
        Instant now = Instant.now();
        QuizAttempt attempt = new QuizAttempt(null, candidateId, quiz.getId(), null, now, null,
                AttemptStatus.IN_PROGRESS, 0, now);
        QuizAttempt savedAttempt = attemptRepository.save(attempt);
        List<QuizQuestionResponse> questions = quiz.getQuestions();
        return QuizAttemptResponse.builder()
                .id(savedAttempt.getId())
                .quizId(savedAttempt.getQuizId())
                .startedAt(savedAttempt.getStartedAt())
                .status(savedAttempt.getStatus().name())
                .currentQuestionIndex(savedAttempt.getCurrentQuestionIndex())
                .questions(questions)
                .build();
    }

    @Override
    @Transactional
    public QuizResultResponse submitAttempt(UUID candidateId, UUID attemptId, SubmitQuizRequest request) {
        QuizAttempt attempt = attemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT,
                        "Bài làm không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Bài làm đã được hoàn thành");
        }

        QuizResponse quiz = quizService.getQuiz(attempt.getQuizId());
        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        Set<UUID> questionIds = new HashSet<>();
        int correctAnswers = 0;

        for (QuizAnswerRequest submittedAnswer : request.getAnswers()) {
            if (!questionIds.add(submittedAnswer.getQuestionId())) {
                throw new BusinessException(ErrorCode.INVALID_INPUT, "Không được trả lời trùng câu hỏi");
            }

            QuizQuestion question = questionRepository.findById(submittedAnswer.getQuestionId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi không tồn tại"));
            if (!quiz.getId().equals(question.getQuizId())) {
                throw new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi không thuộc bài quiz");
            }

            QuizOption option = optionRepository.findById(submittedAnswer.getSelectedOptionId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Lựa chọn không tồn tại"));
            if (!question.getId().equals(option.getQuestionId())) {
                throw new BusinessException(ErrorCode.INVALID_INPUT, "Lựa chọn không thuộc câu hỏi");
            }

            boolean isCorrect = Boolean.TRUE.equals(option.getIsCorrect());
            if (isCorrect) {
                correctAnswers++;
            }
            QuizAttemptAnswer answer = answerRepository.findByAttemptIdAndQuestionId(attemptId, question.getId())
                    .orElseGet(() -> new QuizAttemptAnswer(null, attemptId, question.getId(), option.getId(),
                            Instant.now(), isCorrect));
            answer.setSelectedOptionId(option.getId());
            answer.setAnsweredAt(Instant.now());
            answer.setIsCorrect(isCorrect);
            answerRepository.save(answer);
        }

        float score = questions.isEmpty() ? 0f : (correctAnswers * 100f) / questions.size();
        Instant submittedAt = Instant.now();
        attempt.setScore(score);
        attempt.setSubmittedAt(submittedAt);
        attempt.setStatus(AttemptStatus.COMPLETED);
        attempt.setCurrentQuestionIndex(questions.size());
        attempt.setLastSavedAt(submittedAt);
        attemptRepository.save(attempt);

        return QuizResultResponse.builder()
                .attemptId(attempt.getId())
                .score(score)
                .totalQuestions(questions.size())
                .correctAnswers(correctAnswers)
                .submittedAt(submittedAt)
                .status(attempt.getStatus().name())
                .build();
    }
}