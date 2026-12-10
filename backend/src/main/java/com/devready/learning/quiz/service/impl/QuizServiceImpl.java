package com.devready.learning.quiz.service.impl;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.QuizFilterRequest;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizOptionResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.enums.UserQuizStatus;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizSpecifications;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.devready.learning.quiz.service.QuizService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import com.devready.learning.quiz.dto.request.QuizQuestionRequestDto;
import com.devready.learning.quiz.dto.request.QuizOptionRequestDto;

@Service
@RequiredArgsConstructor
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;
    private final QuizAttemptRepository attemptRepository;

    private static final int DEFAULT_PASSING_SCORE = 70;

    @Override
    @Transactional(readOnly = true)
    public Page<QuizResponse> getQuizzes(QuizFilterRequest filter, Pageable pageable) {
        QuizFilterRequest safeFilter = filter != null ? filter : QuizFilterRequest.builder().build();
        Page<Quiz> page = quizRepository.findAll(QuizSpecifications.fromFilter(safeFilter), pageable);
        Page<QuizResponse> responses = page.map(this::toResponseWithoutQuestions);

        UUID candidateId = safeFilter.getCandidateId();
        if (candidateId != null && !page.isEmpty()) {
            attachUserAttemptStatus(candidateId, page.getContent(), responses.getContent());
        }
        return responses;
    }

    /**
     * Gắn userAttemptStatus và bestScore cho các quiz trong trang hiện tại bằng một truy vấn gộp.
     */
    private void attachUserAttemptStatus(UUID candidateId, List<Quiz> quizzes, List<QuizResponse> responses) {
        List<Long> quizIds = quizzes.stream().map(Quiz::getId).toList();
        Map<Long, List<QuizAttempt>> attemptsByQuiz = attemptRepository
                .findByCandidateIdAndQuizIdIn(candidateId, quizIds).stream()
                .collect(Collectors.groupingBy(QuizAttempt::getQuizId));

        for (int i = 0; i < quizzes.size(); i++) {
            Quiz quiz = quizzes.get(i);
            QuizResponse response = responses.get(i);
            List<QuizAttempt> attempts = attemptsByQuiz.getOrDefault(quiz.getId(), Collections.emptyList());
            int passScore = quiz.getPassingScore() != null ? quiz.getPassingScore() : DEFAULT_PASSING_SCORE;

            Float best = attempts.stream()
                    .filter(a -> a.getStatus() == AttemptStatus.COMPLETED && a.getScore() != null)
                    .map(QuizAttempt::getScore)
                    .max(Float::compare)
                    .orElse(null);
            boolean hasCompleted = attempts.stream().anyMatch(a -> a.getStatus() == AttemptStatus.COMPLETED);
            boolean hasInProgress = attempts.stream().anyMatch(a -> a.getStatus() == AttemptStatus.IN_PROGRESS);

            UserQuizStatus status;
            if (best != null && best >= passScore) {
                status = UserQuizStatus.PASSED;
            } else if (hasCompleted) {
                status = UserQuizStatus.FAILED;
            } else if (hasInProgress) {
                status = UserQuizStatus.IN_PROGRESS;
            } else {
                status = UserQuizStatus.NOT_ATTEMPTED;
            }
            response.setUserAttemptStatus(status);
            response.setBestScore(best);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResponse getQuiz(Long quizId, boolean includeAnswers) {
        Quiz quiz = findQuiz(quizId);
        if (!includeAnswers && !Boolean.TRUE.equals(quiz.getIsActive())) {
            throw new BusinessException(ErrorCode.QUIZ_NOT_FOUND,
                    "Không tìm thấy bài trắc nghiệm với ID: " + quizId);
        }
        return toResponse(quiz, includeAnswers);
    }

    @Override
    @Transactional
    public QuizResponse createQuiz(CreateQuizRequest request) {
        Quiz quiz = new Quiz(
                null,
                request.getTitle(),
                request.getTopic(),
                request.getLevel(),
                request.getTargetPosition(),
                request.getDurationMinutes(),
                request.getQuestions() != null ? request.getQuestions().size() : 0,
                true,
                request.getPassingScore() != null ? request.getPassingScore() : 70
        );
        Quiz savedQuiz = quizRepository.save(quiz);
        if (request.getQuestions() != null && !request.getQuestions().isEmpty()) {
            saveOrUpdateQuizQuestions(savedQuiz.getId(), request.getQuestions());
            return toResponse(savedQuiz);
        }
        return toResponseWithoutQuestions(savedQuiz);
    }

    @Override
    @Transactional
    public QuizResponse updateQuiz(Long quizId, UpdateQuizRequest request) {
        Quiz quiz = findQuiz(quizId);
        quiz.setTitle(request.getTitle());
        quiz.setTopic(request.getTopic());
        quiz.setLevel(request.getLevel());
        quiz.setTargetPosition(request.getTargetPosition());
        quiz.setDurationMinutes(request.getDurationMinutes());
        if (request.getPassingScore() != null) {
            quiz.setPassingScore(request.getPassingScore());
        }
        if (request.getIsActive() != null) {
            quiz.setIsActive(request.getIsActive());
        }
        quiz.setUpdatedAt(Instant.now());
        if (request.getQuestions() != null) {
            saveOrUpdateQuizQuestions(quiz.getId(), request.getQuestions());
            quiz.setTotalQuestions(request.getQuestions().size());
        }
        return toResponse(quizRepository.save(quiz));
    }

    @Override
    @Transactional
    public QuizQuestionResponse updateQuestion(Long questionId, QuizQuestionRequestDto request) {
        QuizQuestion q = questionRepository.findById(questionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi với ID: " + questionId));

        if (request.getContent() != null) q.setContent(request.getContent());
        if (request.getCodeSnippet() != null) q.setCodeSnippet(request.getCodeSnippet());
        if (request.getAnswerSummary() != null) q.setAnswerSummary(request.getAnswerSummary());
        if (request.getReferencesUrl() != null) q.setReferencesUrl(request.getReferencesUrl());
        if (request.getOrderIndex() != null) q.setOrderIndex(request.getOrderIndex());

        QuizQuestion saved = questionRepository.save(q);

        if (request.getOptions() != null) {
            List<QuizOption> existingOpts = optionRepository.findByQuestionIdOrderByOrderIndexAsc(saved.getId());
            Map<Long, QuizOption> optMap = existingOpts.stream()
                    .filter(o -> o.getId() != null)
                    .collect(Collectors.toMap(QuizOption::getId, Function.identity(), (a, b) -> a));

            Set<Long> keptOptIds = new HashSet<>();
            int optIdx = 1;
            for (QuizOptionRequestDto optDto : request.getOptions()) {
                QuizOption opt;
                if (optDto.getId() != null && optMap.containsKey(optDto.getId())) {
                    opt = optMap.get(optDto.getId());
                    opt.setContent(optDto.getContent() != null ? optDto.getContent() : "");
                    opt.setIsCorrect(Boolean.TRUE.equals(optDto.getIsCorrect()));
                    opt.setOrderIndex(optDto.getOrderIndex() != null ? optDto.getOrderIndex() : optIdx);
                    opt.setExplanation(optDto.getExplanation());
                } else {
                    opt = new QuizOption(
                            null,
                            saved.getId(),
                            optDto.getContent() != null ? optDto.getContent() : "",
                            Boolean.TRUE.equals(optDto.getIsCorrect()),
                            optDto.getOrderIndex() != null ? optDto.getOrderIndex() : optIdx,
                            optDto.getExplanation()
                    );
                }
                optIdx++;
                QuizOption savedOpt = optionRepository.save(opt);
                keptOptIds.add(savedOpt.getId());
            }

            for (QuizOption oldOpt : existingOpts) {
                if (!keptOptIds.contains(oldOpt.getId())) {
                    optionRepository.delete(oldOpt);
                }
            }
        }

        List<QuizOption> options = optionRepository.findByQuestionIdOrderByOrderIndexAsc(saved.getId());
        List<QuizOptionResponse> optionResponses = options.stream()
                .map(opt -> QuizOptionResponse.builder()
                        .id(opt.getId())
                        .content(opt.getContent())
                        .isCorrect(opt.getIsCorrect())
                        .orderIndex(opt.getOrderIndex())
                        .explanation(opt.getExplanation())
                        .build())
                .toList();

        return QuizQuestionResponse.builder()
                .id(saved.getId())
                .content(saved.getContent())
                .codeSnippet(saved.getCodeSnippet())
                .answerSummary(saved.getAnswerSummary())
                .referencesUrl(saved.getReferencesUrl())
                .orderIndex(saved.getOrderIndex())
                .options(optionResponses)
                .build();
    }

    @Override
    @Transactional
    public void deleteQuestion(Long questionId) {
        QuizQuestion q = questionRepository.findById(questionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi với ID: " + questionId));
        List<QuizOption> opts = optionRepository.findByQuestionIdOrderByOrderIndexAsc(questionId);
        optionRepository.deleteAll(opts);
        questionRepository.delete(q);
        questionRepository.flush();

        if (q.getQuizId() != null) {
            quizRepository.findById(q.getQuizId()).ifPresent(quiz -> {
                quiz.setTotalQuestions((int) questionRepository.countByQuizId(quiz.getId()));
                quiz.setUpdatedAt(Instant.now());
                quizRepository.save(quiz);
            });
        }
    }

    private void saveOrUpdateQuizQuestions(Long quizId, List<QuizQuestionRequestDto> questionDtos) {
        List<QuizQuestion> existingQuestions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quizId);
        Map<Long, QuizQuestion> existingQuestionMap = existingQuestions.stream()
                .filter(q -> q.getId() != null)
                .collect(Collectors.toMap(QuizQuestion::getId, Function.identity(), (a, b) -> a));

        Set<Long> keptQuestionIds = new HashSet<>();
        int defaultOrder = 1;

        for (QuizQuestionRequestDto qDto : questionDtos) {
            QuizQuestion q;
            if (qDto.getId() != null && existingQuestionMap.containsKey(qDto.getId())) {
                q = existingQuestionMap.get(qDto.getId());
                q.setContent(qDto.getContent() != null ? qDto.getContent() : "");
                q.setCodeSnippet(qDto.getCodeSnippet());
                q.setAnswerSummary(qDto.getAnswerSummary());
                q.setReferencesUrl(qDto.getReferencesUrl());
                q.setOrderIndex(qDto.getOrderIndex() != null ? qDto.getOrderIndex() : defaultOrder);
            } else {
                q = QuizQuestion.builder()
                        .quizId(quizId)
                        .content(qDto.getContent() != null ? qDto.getContent() : "")
                        .codeSnippet(qDto.getCodeSnippet())
                        .answerSummary(qDto.getAnswerSummary())
                        .referencesUrl(qDto.getReferencesUrl())
                        .orderIndex(qDto.getOrderIndex() != null ? qDto.getOrderIndex() : defaultOrder)
                        .build();
            }
            defaultOrder++;
            QuizQuestion savedQ = questionRepository.save(q);
            keptQuestionIds.add(savedQ.getId());

            if (qDto.getOptions() != null) {
                List<QuizOption> existingOpts = optionRepository.findByQuestionIdOrderByOrderIndexAsc(savedQ.getId());
                Map<Long, QuizOption> optMap = existingOpts.stream()
                        .filter(o -> o.getId() != null)
                        .collect(Collectors.toMap(QuizOption::getId, Function.identity(), (a, b) -> a));

                Set<Long> keptOptIds = new HashSet<>();
                int optIdx = 1;
                for (QuizOptionRequestDto optDto : qDto.getOptions()) {
                    QuizOption opt;
                    if (optDto.getId() != null && optMap.containsKey(optDto.getId())) {
                        opt = optMap.get(optDto.getId());
                        opt.setContent(optDto.getContent() != null ? optDto.getContent() : "");
                        opt.setIsCorrect(Boolean.TRUE.equals(optDto.getIsCorrect()));
                        opt.setOrderIndex(optDto.getOrderIndex() != null ? optDto.getOrderIndex() : optIdx);
                        opt.setExplanation(optDto.getExplanation());
                    } else {
                        opt = new QuizOption(
                                null,
                                savedQ.getId(),
                                optDto.getContent() != null ? optDto.getContent() : "",
                                Boolean.TRUE.equals(optDto.getIsCorrect()),
                                optDto.getOrderIndex() != null ? optDto.getOrderIndex() : optIdx,
                                optDto.getExplanation()
                        );
                    }
                    optIdx++;
                    QuizOption savedOpt = optionRepository.save(opt);
                    keptOptIds.add(savedOpt.getId());
                }

                for (QuizOption oldOpt : existingOpts) {
                    if (!keptOptIds.contains(oldOpt.getId())) {
                        optionRepository.delete(oldOpt);
                    }
                }
            }
        }

        for (QuizQuestion oldQ : existingQuestions) {
            if (!keptQuestionIds.contains(oldQ.getId())) {
                List<QuizOption> oldOpts = optionRepository.findByQuestionIdOrderByOrderIndexAsc(oldQ.getId());
                optionRepository.deleteAll(oldOpts);
                questionRepository.delete(oldQ);
            }
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getDistinctTopics() {
        return quizRepository.findDistinctTopics();
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getDistinctLevels() {
        return quizRepository.findDistinctActiveLevels();
    }

    @Override
    @Transactional
    public void deleteQuiz(Long quizId) {
        Quiz quiz = findQuiz(quizId);
        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quizId);
        if (!questions.isEmpty()) {
            List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();
            optionRepository.deleteAll(optionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds));
            questionRepository.deleteAll(questions);
        }
        quizRepository.delete(quiz);
    }

    public Quiz findQuiz(Long quizId) {
        return quizRepository.findById(quizId)
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND,
                        "Không tìm thấy bài trắc nghiệm với ID: " + quizId));
    }

    private QuizResponse toResponse(Quiz quiz) {
        return toResponse(quiz, true);
    }

    private QuizResponse toResponse(Quiz quiz, boolean includeAnswers) {
        List<QuizQuestion> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId());
        List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();

        Map<Long, List<QuizOption>> optionsByQuestionId = questionIds.isEmpty()
                ? Collections.emptyMap()
                : optionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));

        List<QuizQuestionResponse> questionResponses = questions.stream()
                .map(q -> {
                    List<QuizOption> options = optionsByQuestionId.getOrDefault(q.getId(), Collections.emptyList());
                    List<QuizOptionResponse> optionResponses = options.stream()
                            .map(opt -> QuizOptionResponse.builder()
                                    .id(opt.getId())
                                    .content(opt.getContent())
                                    .isCorrect(includeAnswers ? Boolean.TRUE.equals(opt.getIsCorrect()) : null)
                                    .orderIndex(opt.getOrderIndex())
                                    .explanation(includeAnswers ? opt.getExplanation() : null)
                                    .build())
                            .toList();

                    return QuizQuestionResponse.builder()
                            .id(q.getId())
                            .content(q.getContent())
                            .codeSnippet(q.getCodeSnippet())
                            .answerSummary(includeAnswers ? q.getAnswerSummary() : null)
                            .referencesUrl(includeAnswers ? q.getReferencesUrl() : null)
                            .orderIndex(q.getOrderIndex())
                            .options(optionResponses)
                            .build();
                })
                .toList();

        return QuizResponse.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .topic(quiz.getTopic())
                .level(quiz.getLevel())
                .targetPosition(quiz.getTargetPosition())
                .durationMinutes(quiz.getDurationMinutes())
                .totalQuestions(quiz.getTotalQuestions() != null && quiz.getTotalQuestions() > 0 ? quiz.getTotalQuestions() : questions.size())
                .passingScore(quiz.getPassingScore() != null ? quiz.getPassingScore() : DEFAULT_PASSING_SCORE)
                .isActive(quiz.getIsActive())
                .createdAt(quiz.getCreatedAt())
                .updatedAt(quiz.getUpdatedAt())
                .questions(questionResponses)
                .build();
    }

    private QuizResponse toResponseWithoutQuestions(Quiz quiz) {
        return QuizResponse.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .topic(quiz.getTopic())
                .level(quiz.getLevel())
                .targetPosition(quiz.getTargetPosition())
                .durationMinutes(quiz.getDurationMinutes())
                .totalQuestions(quiz.getTotalQuestions())
                .passingScore(quiz.getPassingScore() != null ? quiz.getPassingScore() : DEFAULT_PASSING_SCORE)
                .isActive(quiz.getIsActive())
                .createdAt(quiz.getCreatedAt())
                .updatedAt(quiz.getUpdatedAt())
                .questions(new ArrayList<>())
                .build();
    }
}
