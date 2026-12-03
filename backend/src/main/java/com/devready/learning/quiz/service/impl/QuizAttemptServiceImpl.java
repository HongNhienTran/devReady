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
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizAttemptServiceImpl implements QuizAttemptService {

    /** Sai số cho phép (giây) do độ trễ mạng khi kiểm tra hạn nộp ở chế độ EXAM. */
    static final long EXAM_GRACE_SECONDS = 15;

    /** Số câu tối đa trả về trong ngân hàng câu sai. */
    static final int WRONG_QUESTION_LIMIT = 20;

    private static final int DEFAULT_PASSING_SCORE = 70;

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
                .filter(q -> Boolean.TRUE.equals(q.getIsActive()))
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND,
                        "Không tìm thấy đề thi hoặc đề thi đã ngừng hoạt động (ID: " + quizId + ")"));

        QuizMode selectedMode = (mode != null) ? mode : QuizMode.EXAM;
        boolean revealAnswers = selectedMode == QuizMode.PRACTICE;
        Instant now = Instant.now();

        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        Map<Long, List<QuizOption>> optionsByQuestionId = loadOptions(questions);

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
                .map(q -> QuizQuestionResponse.builder()
                        .id(q.getId())
                        .content(q.getContent())
                        .codeSnippet(q.getCodeSnippet())
                        // Trong chế độ EXAM, ẩn đáp án / giải thích khi chưa nộp bài
                        .answerSummary(revealAnswers ? q.getAnswerSummary() : null)
                        .referencesUrl(revealAnswers ? q.getReferencesUrl() : null)
                        .orderIndex(q.getOrderIndex())
                        .options(toOptionResponses(
                                optionsByQuestionId.getOrDefault(q.getId(), Collections.emptyList()), revealAnswers))
                        .build())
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
        QuizAttempt attempt = loadAttemptForUpdate(candidateId, attemptId);
        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Bài làm đã hoàn thành hoặc đã kết thúc");
        }

        Quiz quiz = loadQuiz(attempt.getQuizId());
        Instant now = Instant.now();
        if (isExamTimeExceeded(attempt, quiz, now)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Đã hết thời gian làm bài, không thể lưu thêm đáp án. Vui lòng nộp bài.");
        }

        QuizAttemptResponse.SavedAnswerItem item = persistAnswer(attempt, request, now);

        if (request.getCurrentQuestionIndex() != null && request.getCurrentQuestionIndex() >= 0) {
            attempt.setCurrentQuestionIndex(request.getCurrentQuestionIndex());
        }
        attempt.setLastSavedAt(now);
        attemptRepository.save(attempt);

        return item;
    }

    @Override
    @Transactional
    public QuizResultResponse submitAttempt(UUID candidateId, Long attemptId, SubmitQuizRequest request) {
        // Khóa attempt để hai request submit đồng thời không cùng chấm điểm / cộng LearningProgress
        QuizAttempt attempt = loadAttemptForUpdate(candidateId, attemptId);

        if (attempt.getStatus() == AttemptStatus.ABANDONED) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Bài làm đã bị hủy, không thể nộp bài");
        }

        Quiz quiz = loadQuiz(attempt.getQuizId());

        if (attempt.getStatus() == AttemptStatus.COMPLETED) {
            // Idempotent: nộp lại chỉ trả về kết quả cũ, không chấm lại và không cộng tiến độ lần nữa
            return toResultResponse(attempt, quiz, gradeAttempt(attempt, quiz, false).reviews());
        }

        Instant now = Instant.now();
        boolean overdue = isExamTimeExceeded(attempt, quiz, now);

        // Lưu bổ sung các câu trả lời gửi kèm request submit.
        // Nếu đã quá hạn (EXAM) thì bỏ qua: chỉ chấm các đáp án đã lưu trong thời gian cho phép.
        if (!overdue && request != null && request.getAnswers() != null) {
            for (QuizAnswerRequest ansReq : request.getAnswers()) {
                if (ansReq != null && ansReq.getQuestionId() != null) {
                    persistAnswer(attempt, ansReq, now);
                }
            }
        }

        GradeOutcome outcome = gradeAttempt(attempt, quiz, true);
        int totalQuestions = outcome.reviews().size();
        float score = (totalQuestions > 0)
                ? Math.round((outcome.totalCorrect() * 100.0f / totalQuestions) * 10.0f) / 10.0f
                : 0.0f;

        attempt.setStatus(AttemptStatus.COMPLETED);
        attempt.setScore(score);
        attempt.setTotalCorrect(outcome.totalCorrect());
        attempt.setTotalQuestions(totalQuestions);
        attempt.setDurationSeconds(computeTimeSpentSeconds(attempt, quiz, request, now));
        attempt.setSubmittedAt(now);
        attempt.setLastSavedAt(now);
        attemptRepository.save(attempt);

        // Cập nhật tiến độ học tập (LearningProgress) – chỉ chạy một lần cho mỗi attempt
        updateLearningProgress(candidateId);

        return toResultResponse(attempt, quiz, outcome.reviews());
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResultResponse getAttemptResult(UUID candidateId, Long attemptId) {
        QuizAttempt attempt = attemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT,
                        "Bài làm không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        if (attempt.getStatus() != AttemptStatus.COMPLETED) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Bài làm chưa được nộp, không thể xem kết quả và đáp án");
        }

        Quiz quiz = loadQuiz(attempt.getQuizId());
        return toResultResponse(attempt, quiz, gradeAttempt(attempt, quiz, false).reviews());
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
                    int passScore = (quiz != null && quiz.getPassingScore() != null) ? quiz.getPassingScore() : DEFAULT_PASSING_SCORE;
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

    @Override
    @Transactional(readOnly = true)
    public List<WrongQuizQuestionResponse> getWrongQuestions(UUID candidateId) {
        // Duyệt các attempt đã nộp, mới nhất trước
        List<QuizAttempt> attempts = attemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId).stream()
                .filter(a -> a.getStatus() == AttemptStatus.COMPLETED && a.getSubmittedAt() != null)
                .sorted(Comparator.comparing(QuizAttempt::getSubmittedAt).reversed())
                .toList();
        if (attempts.isEmpty()) {
            return Collections.emptyList();
        }

        // Với mỗi câu hỏi, chỉ lần trả lời gần nhất quyết định câu đó còn "sai" hay không.
        Set<Long> decidedQuestionIds = new HashSet<>();
        Map<Long, QuizAttemptAnswer> wrongByQuestionId = new LinkedHashMap<>();
        Map<Long, Long> quizIdByQuestionId = new HashMap<>();

        outer:
        for (QuizAttempt attempt : attempts) {
            for (QuizAttemptAnswer ans : answerRepository.findByAttemptId(attempt.getId())) {
                Long questionId = ans.getQuestionId();
                if (questionId == null || ans.getIsCorrect() == null) {
                    continue;
                }
                if (!decidedQuestionIds.add(questionId)) {
                    continue; // đã có lần trả lời mới hơn quyết định
                }
                if (Boolean.FALSE.equals(ans.getIsCorrect())) {
                    wrongByQuestionId.put(questionId, ans);
                    quizIdByQuestionId.put(questionId, attempt.getQuizId());
                    if (wrongByQuestionId.size() >= WRONG_QUESTION_LIMIT) {
                        break outer;
                    }
                }
            }
        }

        if (wrongByQuestionId.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> qIds = new ArrayList<>(wrongByQuestionId.keySet());
        Map<Long, QuizQuestion> questionMap = questionRepository.findAllById(qIds).stream()
                .collect(Collectors.toMap(QuizQuestion::getId, q -> q));
        Map<Long, List<QuizOption>> optionsMap = optionRepository.findByQuestionIdInOrderByOrderIndexAsc(qIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));
        Map<Long, Quiz> quizMap = quizRepository.findAllById(new HashSet<>(quizIdByQuestionId.values())).stream()
                .collect(Collectors.toMap(Quiz::getId, q -> q));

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
                            .isCorrect(isCorrectOption(opt))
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
            if (result.size() >= WRONG_QUESTION_LIMIT) break;
        }
        return result;
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private QuizAttempt loadAttemptForUpdate(UUID candidateId, Long attemptId) {
        return attemptRepository.findByIdAndCandidateIdForUpdate(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT,
                        "Bài làm không tồn tại hoặc không thuộc về ứng viên hiện tại"));
    }

    private Quiz loadQuiz(Long quizId) {
        return quizRepository.findById(quizId)
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND, "Không tìm thấy bài quiz"));
    }

    private Map<Long, List<QuizOption>> loadOptions(List<QuizQuestion> questions) {
        List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();
        return questionIds.isEmpty()
                ? Collections.emptyMap()
                : optionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));
    }

    private static boolean isCorrectOption(QuizOption option) {
        return option != null && Boolean.TRUE.equals(option.getIsCorrect());
    }

    private static long examLimitSeconds(Quiz quiz) {
        int minutes = (quiz.getDurationMinutes() != null && quiz.getDurationMinutes() > 0) ? quiz.getDurationMinutes() : 15;
        return minutes * 60L;
    }

    /** EXAM: thời gian thực từ lúc bắt đầu đã vượt quá thời lượng đề + sai số mạng hay chưa. */
    private boolean isExamTimeExceeded(QuizAttempt attempt, Quiz quiz, Instant now) {
        if (attempt.getMode() != QuizMode.EXAM || attempt.getStartedAt() == null) {
            return false;
        }
        long elapsed = Duration.between(attempt.getStartedAt(), now).toSeconds();
        return elapsed > examLimitSeconds(quiz) + EXAM_GRACE_SECONDS;
    }

    /**
     * Thời gian làm bài được tính phía server.
     * - EXAM: thời gian thực (now - startedAt), tối đa bằng thời lượng đề.
     * - PRACTICE: chấp nhận giá trị client nếu không vượt quá thời gian thực (cho phép tạm dừng), ngược lại dùng thời gian thực.
     */
    private int computeTimeSpentSeconds(QuizAttempt attempt, Quiz quiz, SubmitQuizRequest request, Instant now) {
        long elapsed = Math.max(1, Duration.between(attempt.getStartedAt(), now).toSeconds());
        if (attempt.getMode() == QuizMode.EXAM) {
            return (int) Math.min(elapsed, examLimitSeconds(quiz));
        }
        Integer clientSeconds = request != null ? request.getDurationSeconds() : null;
        if (clientSeconds != null && clientSeconds > 0 && clientSeconds <= elapsed + EXAM_GRACE_SECONDS) {
            return (int) Math.min(clientSeconds, elapsed);
        }
        return (int) Math.min(elapsed, Integer.MAX_VALUE);
    }

    /**
     * Kiểm tra câu hỏi/đáp án thuộc đúng đề của attempt rồi upsert QuizAttemptAnswer.
     * Gọi bên trong transaction đã khóa attempt.
     */
    private QuizAttemptResponse.SavedAnswerItem persistAnswer(QuizAttempt attempt, QuizAnswerRequest request, Instant now) {
        Long questionId = request.getQuestionId();
        if (questionId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "questionId không được để trống");
        }

        QuizQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi không tồn tại"));
        if (!Objects.equals(question.getQuizId(), attempt.getQuizId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi không thuộc về bài quiz của lượt làm này");
        }

        Boolean isCorrect = null;
        if (request.getSelectedOptionId() != null) {
            QuizOption option = optionRepository.findById(request.getSelectedOptionId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Lựa chọn đáp án không hợp lệ"));
            if (!Objects.equals(option.getQuestionId(), questionId)) {
                throw new BusinessException(ErrorCode.INVALID_INPUT, "Đáp án không thuộc về câu hỏi này");
            }
            isCorrect = isCorrectOption(option);
        }

        QuizAttemptAnswer answer = answerRepository.findByAttemptIdAndQuestionId(attempt.getId(), questionId)
                .orElseGet(() -> new QuizAttemptAnswer(null, attempt.getId(), questionId, null, null, null, false));

        answer.setSelectedOptionId(request.getSelectedOptionId());
        answer.setIsCorrect(isCorrect);
        answer.setAnsweredAt(now);
        if (request.getIsMarkedForReview() != null) {
            answer.setIsMarkedForReview(request.getIsMarkedForReview());
        } else if (answer.getIsMarkedForReview() == null) {
            answer.setIsMarkedForReview(false);
        }
        answerRepository.save(answer);

        return QuizAttemptResponse.SavedAnswerItem.builder()
                .questionId(questionId)
                .selectedOptionId(answer.getSelectedOptionId())
                .isMarkedForReview(answer.getIsMarkedForReview())
                .isCorrect(attempt.getMode() == QuizMode.PRACTICE ? isCorrect : null)
                .build();
    }

    private record GradeOutcome(List<QuizResultResponse.QuestionReviewItem> reviews, int totalCorrect) {
    }

    /**
     * Chấm điểm từng câu: câu đúng khi option được chọn là một trong các option có isCorrect = true
     * (nhất quán với saveAnswer, kể cả khi đề có nhiều đáp án đúng).
     *
     * @param persistCorrectness true khi nộp bài: ghi lại isCorrect vào QuizAttemptAnswer
     */
    private GradeOutcome gradeAttempt(QuizAttempt attempt, Quiz quiz, boolean persistCorrectness) {
        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        Map<Long, List<QuizOption>> optionsByQuestionId = loadOptions(questions);
        Map<Long, QuizAttemptAnswer> answerByQuestionId = answerRepository.findByAttemptId(attempt.getId()).stream()
                .collect(Collectors.toMap(QuizAttemptAnswer::getQuestionId, a -> a, (a1, a2) -> a1));

        int totalCorrect = 0;
        List<QuizResultResponse.QuestionReviewItem> reviews = new ArrayList<>();

        for (QuizQuestion q : questions) {
            List<QuizOption> options = optionsByQuestionId.getOrDefault(q.getId(), Collections.emptyList());
            QuizAttemptAnswer ans = answerByQuestionId.get(q.getId());
            Long selectedOptionId = (ans != null) ? ans.getSelectedOptionId() : null;

            Set<Long> correctOptionIds = options.stream()
                    .filter(QuizAttemptServiceImpl::isCorrectOption)
                    .map(QuizOption::getId)
                    .collect(Collectors.toSet());
            Long correctOptionId = options.stream()
                    .filter(QuizAttemptServiceImpl::isCorrectOption)
                    .map(QuizOption::getId)
                    .findFirst()
                    .orElse(null);

            boolean isQuestionCorrect = selectedOptionId != null && correctOptionIds.contains(selectedOptionId);
            if (isQuestionCorrect) {
                totalCorrect++;
            }

            if (persistCorrectness && ans != null) {
                ans.setIsCorrect(isQuestionCorrect);
                answerRepository.save(ans);
            }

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
                    .isMarkedForReview(ans != null && Boolean.TRUE.equals(ans.getIsMarkedForReview()))
                    .options(toOptionResponses(options, true))
                    .build());
        }

        return new GradeOutcome(reviews, totalCorrect);
    }

    private static List<QuizOptionResponse> toOptionResponses(List<QuizOption> options, boolean revealAnswers) {
        return options.stream()
                .map(opt -> QuizOptionResponse.builder()
                        .id(opt.getId())
                        .content(opt.getContent())
                        .orderIndex(opt.getOrderIndex())
                        .isCorrect(revealAnswers ? isCorrectOption(opt) : null)
                        .explanation(revealAnswers ? opt.getExplanation() : null)
                        .build())
                .toList();
    }

    private QuizResultResponse toResultResponse(QuizAttempt attempt, Quiz quiz,
                                                List<QuizResultResponse.QuestionReviewItem> reviews) {
        int passScore = quiz.getPassingScore() != null ? quiz.getPassingScore() : DEFAULT_PASSING_SCORE;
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

    private void updateLearningProgress(UUID candidateId) {
        LearningProgress progress = learningProgressRepository.findById(candidateId)
                .orElse(LearningProgress.builder()
                        .candidateId(candidateId)
                        .totalFlashcards(0)
                        .totalQuizzes(0)
                        .totalInterviews(0)
                        .updatedAt(LocalDateTime.now())
                        .build());

        int current = progress.getTotalQuizzes() != null ? progress.getTotalQuizzes() : 0;
        progress.setTotalQuizzes(current + 1);
        progress.setUpdatedAt(LocalDateTime.now());
        learningProgressRepository.save(progress);
    }
}
