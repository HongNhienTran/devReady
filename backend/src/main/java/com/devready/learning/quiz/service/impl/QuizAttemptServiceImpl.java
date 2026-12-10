package com.devready.learning.quiz.service.impl;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.enums.QuizMode;
import com.devready.learning.quiz.dto.request.QuizAnswerRequest;
import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptHistoryResponse;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizOptionResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;
import com.devready.learning.quiz.dto.response.WrongQuizQuestionResponse;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.entity.QuizAttemptAnswer;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizAttemptAnswerRepository;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.devready.learning.quiz.service.QuizAttemptService;
import com.devready.learning.progress.entity.LearningProgress;
import com.devready.learning.progress.repository.LearningProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizAttemptServiceImpl implements QuizAttemptService {

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository attemptRepository;
    private final QuizAttemptAnswerRepository answerRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;
    private final LearningProgressRepository learningProgressRepository;

    @Override
    @Transactional
    public QuizAttemptResponse startAttempt(UUID candidateId, Long quizId, QuizMode mode) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND, "Không tìm thấy đề thi với ID: " + quizId));

        QuizMode selectedMode = (mode != null) ? mode : QuizMode.EXAM;
        Instant now = Instant.now();

        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();

        Map<Long, List<QuizOption>> optionsByQuestionId = questionIds.isEmpty()
                ? Collections.emptyMap()
                : optionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));

        QuizAttempt attempt = new QuizAttempt(
                null,
                candidateId,
                quiz.getId(),
                selectedMode,
                null,
                0,
                questions.size(),
                0,
                now,
                null,
                AttemptStatus.IN_PROGRESS,
                0,
                now
        );
        QuizAttempt savedAttempt = attemptRepository.save(attempt);

        List<QuizQuestionResponse> questionResponses = questions.stream()
                .map(q -> {
                    List<QuizOption> options = optionsByQuestionId.getOrDefault(q.getId(), Collections.emptyList());
                    List<QuizOptionResponse> optionResponses = options.stream()
                            .map(opt -> QuizOptionResponse.builder()
                                    .id(opt.getId())
                                    .content(opt.getContent())
                                    .orderIndex(opt.getOrderIndex())
                                    // Trong chế độ EXAM, ẩn isCorrect và explanation khi chưa nộp bài
                                    .isCorrect(selectedMode == QuizMode.PRACTICE ? opt.getIsCorrect() : null)
                                    .explanation(selectedMode == QuizMode.PRACTICE ? opt.getExplanation() : null)
                                    .build())
                            .toList();

                    return QuizQuestionResponse.builder()
                            .id(q.getId())
                            .content(q.getContent())
                            .codeSnippet(q.getCodeSnippet())
                            .answerSummary(selectedMode == QuizMode.PRACTICE ? q.getAnswerSummary() : null)
                            .referencesUrl(selectedMode == QuizMode.PRACTICE ? q.getReferencesUrl() : null)
                            .orderIndex(q.getOrderIndex())
                            .options(optionResponses)
                            .build();
                })
                .toList();

        return QuizAttemptResponse.builder()
                .id(savedAttempt.getId())
                .quizId(quiz.getId())
                .quizTitle(quiz.getTitle())
                .topic(quiz.getTopic())
                .mode(savedAttempt.getMode())
                .durationMinutes(quiz.getDurationMinutes())
                .startedAt(savedAttempt.getStartedAt())
                .status(savedAttempt.getStatus())
                .currentQuestionIndex(savedAttempt.getCurrentQuestionIndex())
                .totalQuestions(questions.size())
                .questions(questionResponses)
                .savedAnswers(new ArrayList<>())
                .build();
    }

    @Override
    @Transactional
    public QuizAttemptResponse.SavedAnswerItem saveAnswer(UUID candidateId, Long attemptId, QuizAnswerRequest request) {
        QuizAttempt attempt = attemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT,
                        "Bài làm không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Bài làm đã hoàn thành hoặc đã kết thúc");
        }

        Boolean isCorrect = null;
        if (request.getSelectedOptionId() != null) {
            QuizOption option = optionRepository.findById(request.getSelectedOptionId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Lựa chọn đáp án không hợp lệ"));
            if (!Objects.equals(option.getQuestionId(), request.getQuestionId())) {
                throw new BusinessException(ErrorCode.INVALID_INPUT, "Đáp án không thuộc về câu hỏi này");
            }
            isCorrect = option.getIsCorrect();
        }

        QuizAttemptAnswer answer = answerRepository.findByAttemptIdAndQuestionId(attemptId, request.getQuestionId())
                .orElse(new QuizAttemptAnswer(null, attemptId, request.getQuestionId(), null, null, null));

        answer.setSelectedOptionId(request.getSelectedOptionId());
        answer.setIsCorrect(isCorrect);
        answer.setAnsweredAt(Instant.now());
        answerRepository.save(answer);

        if (request.getCurrentQuestionIndex() != null && request.getCurrentQuestionIndex() >= 0) {
            attempt.setCurrentQuestionIndex(request.getCurrentQuestionIndex());
        }
        attempt.setLastSavedAt(Instant.now());
        attemptRepository.save(attempt);

        return QuizAttemptResponse.SavedAnswerItem.builder()
                .questionId(request.getQuestionId())
                .selectedOptionId(request.getSelectedOptionId())
                .isMarkedForReview(request.getIsMarkedForReview())
                .isCorrect(attempt.getMode() == QuizMode.PRACTICE ? isCorrect : null)
                .build();
    }

    @Override
    @Transactional
    public QuizResultResponse submitAttempt(UUID candidateId, Long attemptId, SubmitQuizRequest request) {
        QuizAttempt attempt = attemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT,
                        "Bài làm không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        if (attempt.getStatus() == AttemptStatus.COMPLETED) {
            return getAttemptResult(candidateId, attemptId);
        }

        // Lưu bổ sung các câu trả lời nếu có gửi kèm trong request submit
        if (request != null && request.getAnswers() != null) {
            for (QuizAnswerRequest ansReq : request.getAnswers()) {
                if (ansReq.getQuestionId() != null) {
                    saveAnswer(candidateId, attemptId, ansReq);
                }
            }
        }

        Quiz quiz = quizRepository.findById(attempt.getQuizId())
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND, "Không tìm thấy bài quiz"));

        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();

        Map<Long, List<QuizOption>> optionsByQuestionId = questionIds.isEmpty()
                ? Collections.emptyMap()
                : optionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));

        List<QuizAttemptAnswer> savedAnswers = answerRepository.findByAttemptId(attemptId);
        Map<Long, QuizAttemptAnswer> answerByQuestionId = savedAnswers.stream()
                .collect(Collectors.toMap(QuizAttemptAnswer::getQuestionId, a -> a, (k1, k2) -> k1));

        int totalQuestions = questions.size();
        int totalCorrect = 0;

        List<QuizResultResponse.QuestionReviewItem> reviews = new ArrayList<>();

        for (QuizQuestion q : questions) {
            List<QuizOption> options = optionsByQuestionId.getOrDefault(q.getId(), Collections.emptyList());
            QuizAttemptAnswer ans = answerByQuestionId.get(q.getId());

            Long selectedOptionId = (ans != null) ? ans.getSelectedOptionId() : null;

            QuizOption correctOption = options.stream().filter(QuizOption::getIsCorrect).findFirst().orElse(null);
            Long correctOptionId = (correctOption != null) ? correctOption.getId() : null;

            boolean isQuestionCorrect = selectedOptionId != null && Objects.equals(selectedOptionId, correctOptionId);
            if (isQuestionCorrect) {
                totalCorrect++;
            }

            if (ans != null) {
                ans.setIsCorrect(isQuestionCorrect);
                answerRepository.save(ans);
            }

            List<QuizOptionResponse> optionResponses = options.stream()
                    .map(opt -> QuizOptionResponse.builder()
                            .id(opt.getId())
                            .content(opt.getContent())
                            .isCorrect(opt.getIsCorrect())
                            .orderIndex(opt.getOrderIndex())
                            .explanation(opt.getExplanation())
                            .build())
                    .toList();

            reviews.add(QuizResultResponse.QuestionReviewItem.builder()
                    .questionId(q.getId())
                    .content(q.getContent())
                    .codeSnippet(q.getCodeSnippet())
                    .answerSummary(q.getAnswerSummary())
                    .referencesUrl(q.getReferencesUrl())
                    .orderIndex(q.getOrderIndex())
                    .selectedOptionId(selectedOptionId)
                    .correctOptionId(correctOptionId)
                    .isCorrect(isQuestionCorrect)
                    .isMarkedForReview(null)
                    .options(optionResponses)
                    .build());
        }

        float score = (totalQuestions > 0)
                ? (float) (Math.round((totalCorrect * 100.0f / totalQuestions) * 10.0f) / 10.0f)
                : 0.0f;

        Instant now = Instant.now();
        int timeSpent = (request != null && request.getDurationSeconds() != null && request.getDurationSeconds() > 0)
                ? request.getDurationSeconds()
                : (int) Math.max(1, Duration.between(attempt.getStartedAt(), now).toSeconds());

        attempt.setStatus(AttemptStatus.COMPLETED);
        attempt.setScore(score);
        attempt.setTotalCorrect(totalCorrect);
        attempt.setTotalQuestions(totalQuestions);
        attempt.setDurationSeconds(timeSpent);
        attempt.setSubmittedAt(now);
        attempt.setLastSavedAt(now);
        attemptRepository.save(attempt);

        // Cập nhật tiến độ học tập (LearningProgress) và tăng số bài quiz đã làm
        updateLearningProgress(candidateId);

        int passScore = quiz.getPassingScore() != null ? quiz.getPassingScore() : 70;
        boolean isPassed = score >= passScore;

        return QuizResultResponse.builder()
                .attemptId(attempt.getId())
                .quizId(quiz.getId())
                .quizTitle(quiz.getTitle())
                .topic(quiz.getTopic())
                .mode(attempt.getMode())
                .score(score)
                .passingScore(passScore)
                .isPassed(isPassed)
                .totalQuestions(totalQuestions)
                .totalCorrect(totalCorrect)
                .durationSeconds(timeSpent)
                .startedAt(attempt.getStartedAt())
                .submittedAt(now)
                .status(attempt.getStatus())
                .questionReviews(reviews)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResultResponse getAttemptResult(UUID candidateId, Long attemptId) {
        QuizAttempt attempt = attemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT,
                        "Bài làm không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        Quiz quiz = quizRepository.findById(attempt.getQuizId())
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND, "Không tìm thấy bài quiz"));

        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();

        Map<Long, List<QuizOption>> optionsByQuestionId = questionIds.isEmpty()
                ? Collections.emptyMap()
                : optionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));

        List<QuizAttemptAnswer> savedAnswers = answerRepository.findByAttemptId(attemptId);
        Map<Long, QuizAttemptAnswer> answerByQuestionId = savedAnswers.stream()
                .collect(Collectors.toMap(QuizAttemptAnswer::getQuestionId, a -> a, (k1, k2) -> k1));

        List<QuizResultResponse.QuestionReviewItem> reviews = new ArrayList<>();

        for (QuizQuestion q : questions) {
            List<QuizOption> options = optionsByQuestionId.getOrDefault(q.getId(), Collections.emptyList());
            QuizAttemptAnswer ans = answerByQuestionId.get(q.getId());

            Long selectedOptionId = (ans != null) ? ans.getSelectedOptionId() : null;
            QuizOption correctOption = options.stream().filter(QuizOption::getIsCorrect).findFirst().orElse(null);
            Long correctOptionId = (correctOption != null) ? correctOption.getId() : null;
            boolean isQuestionCorrect = selectedOptionId != null && Objects.equals(selectedOptionId, correctOptionId);

            List<QuizOptionResponse> optionResponses = options.stream()
                    .map(opt -> QuizOptionResponse.builder()
                            .id(opt.getId())
                            .content(opt.getContent())
                            .isCorrect(opt.getIsCorrect())
                            .orderIndex(opt.getOrderIndex())
                            .explanation(opt.getExplanation())
                            .build())
                    .toList();

            reviews.add(QuizResultResponse.QuestionReviewItem.builder()
                    .questionId(q.getId())
                    .content(q.getContent())
                    .codeSnippet(q.getCodeSnippet())
                    .answerSummary(q.getAnswerSummary())
                    .referencesUrl(q.getReferencesUrl())
                    .orderIndex(q.getOrderIndex())
                    .selectedOptionId(selectedOptionId)
                    .correctOptionId(correctOptionId)
                    .isCorrect(isQuestionCorrect)
                    .isMarkedForReview(null)
                    .options(optionResponses)
                    .build());
        }

        int passScore = quiz.getPassingScore() != null ? quiz.getPassingScore() : 70;
        boolean isPassed = attempt.getScore() != null && attempt.getScore() >= passScore;

        return QuizResultResponse.builder()
                .attemptId(attempt.getId())
                .quizId(quiz.getId())
                .quizTitle(quiz.getTitle())
                .topic(quiz.getTopic())
                .mode(attempt.getMode())
                .score(attempt.getScore())
                .passingScore(passScore)
                .isPassed(isPassed)
                .totalQuestions(attempt.getTotalQuestions())
                .totalCorrect(attempt.getTotalCorrect())
                .durationSeconds(attempt.getDurationSeconds())
                .startedAt(attempt.getStartedAt())
                .submittedAt(attempt.getSubmittedAt())
                .status(attempt.getStatus())
                .questionReviews(reviews)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizAttemptHistoryResponse> getMyHistory(UUID candidateId) {
        List<QuizAttempt> attempts = attemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId);
        List<Long> quizIds = attempts.stream().map(QuizAttempt::getQuizId).distinct().toList();

        Map<Long, Quiz> quizMap = quizIds.isEmpty()
                ? Collections.emptyMap()
                : quizRepository.findAllById(quizIds).stream()
                .collect(Collectors.toMap(Quiz::getId, q -> q));

        return attempts.stream()
                .map(a -> {
                    Quiz quiz = quizMap.get(a.getQuizId());
                    int passScore = (quiz != null && quiz.getPassingScore() != null) ? quiz.getPassingScore() : 70;
                    boolean isPassed = a.getScore() != null && a.getScore() >= passScore;

                    return QuizAttemptHistoryResponse.builder()
                            .id(a.getId())
                            .quizId(a.getQuizId())
                            .quizTitle(quiz != null ? quiz.getTitle() : "Bài trắc nghiệm chuyên môn")
                            .topic(quiz != null ? quiz.getTopic() : null)
                            .mode(a.getMode())
                            .score(a.getScore())
                            .passingScore(passScore)
                            .isPassed(isPassed)
                            .totalQuestions(a.getTotalQuestions())
                            .totalCorrect(a.getTotalCorrect())
                            .durationMinutes(quiz != null ? quiz.getDurationMinutes() : null)
                            .durationSeconds(a.getDurationSeconds())
                            .status(a.getStatus())
                            .startedAt(a.getStartedAt())
                            .submittedAt(a.getSubmittedAt())
                            .build();
                })
                .toList();
    }

    private void updateLearningProgress(UUID candidateId) {
        LearningProgress progress = learningProgressRepository.findById(candidateId)
                .orElse(LearningProgress.builder()
                        .candidateId(candidateId)
                        .totalFlashcards(0)
                        .totalQuizzes(0)
                        .totalInterviews(0)
                        .updatedAt(LocalDateTime.now())
                        .build());

        progress.setTotalQuizzes(progress.getTotalQuizzes() + 1);
        progress.setUpdatedAt(LocalDateTime.now());
        learningProgressRepository.save(progress);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WrongQuizQuestionResponse> getWrongQuestions(UUID candidateId) {
        List<QuizAttempt> attempts = attemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId).stream()
                .filter(a -> a.getSubmittedAt() != null)
                .limit(20)
                .toList();
        if (attempts.isEmpty()) {
            return Collections.emptyList();
        }

        Map<Long, Quiz> quizMap = quizRepository.findAllById(
                attempts.stream().map(QuizAttempt::getQuizId).filter(Objects::nonNull).collect(Collectors.toSet())
        ).stream().collect(Collectors.toMap(Quiz::getId, q -> q));

        Map<Long, QuizAttemptAnswer> wrongByQuestionId = new java.util.LinkedHashMap<>();
        Map<Long, Long> quizIdByQuestionId = new java.util.HashMap<>();
        for (QuizAttempt attempt : attempts) {
            List<QuizAttemptAnswer> answers = answerRepository.findByAttemptId(attempt.getId());
            for (QuizAttemptAnswer ans : answers) {
                if (Boolean.FALSE.equals(ans.getIsCorrect()) && ans.getQuestionId() != null) {
                    wrongByQuestionId.putIfAbsent(ans.getQuestionId(), ans);
                    quizIdByQuestionId.putIfAbsent(ans.getQuestionId(), attempt.getQuizId());
                }
            }
            if (wrongByQuestionId.size() >= 20) break;
        }

        if (wrongByQuestionId.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> qIds = new ArrayList<>(wrongByQuestionId.keySet());
        Map<Long, QuizQuestion> questionMap = questionRepository.findAllById(qIds).stream()
                .collect(Collectors.toMap(QuizQuestion::getId, q -> q));
        Map<Long, List<QuizOption>> optionsMap = optionRepository.findByQuestionIdInOrderByOrderIndexAsc(qIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));

        List<WrongQuizQuestionResponse> result = new ArrayList<>();
        for (Long qId : qIds) {
            QuizQuestion question = questionMap.get(qId);
            if (question == null) continue;
            Long quizId = quizIdByQuestionId.get(qId);
            Quiz quiz = quizId != null ? quizMap.get(quizId) : null;
            QuizAttemptAnswer ans = wrongByQuestionId.get(qId);
            List<WrongQuizQuestionResponse.WrongOptionItem> optionItems = optionsMap
                    .getOrDefault(qId, Collections.emptyList())
                    .stream()
                    .map(opt -> WrongQuizQuestionResponse.WrongOptionItem.builder()
                            .id(opt.getId())
                            .content(opt.getContent())
                            .isCorrect(Boolean.TRUE.equals(opt.getIsCorrect()))
                            .explanation(opt.getExplanation())
                            .build())
                    .toList();

            result.add(WrongQuizQuestionResponse.builder()
                    .questionId(qId)
                    .quizId(quizId)
                    .quizTitle(quiz != null ? quiz.getTitle() : "Bài trắc nghiệm")
                    .content(question.getContent())
                    .codeSnippet(question.getCodeSnippet())
                    .answerSummary(question.getAnswerSummary())
                    .lastSelectedOptionId(ans != null ? ans.getSelectedOptionId() : null)
                    .options(optionItems)
                    .build());
        }
        return result;
    }
}
