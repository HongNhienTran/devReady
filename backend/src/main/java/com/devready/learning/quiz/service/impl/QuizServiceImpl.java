package com.devready.learning.quiz.service.impl;

import com.devready.common.enums.Position;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizOptionResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.entity.Quiz;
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
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<QuizResponse> getQuizzes(Position targetPosition, String topic, String level, String search, Pageable pageable) {
        String trimmedTopic = (topic != null && !topic.isBlank()) ? topic.trim() : null;
        String trimmedLevel = (level != null && !level.isBlank()) ? level.trim() : null;
        String trimmedSearch = (search != null && !search.isBlank()) ? search.trim() : null;

        return quizRepository.filterQuizzes(targetPosition, trimmedTopic, trimmedLevel, trimmedSearch, pageable)
                .map(this::toResponseWithoutQuestions);
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResponse getQuiz(Long quizId) {
        return toResponse(findQuiz(quizId));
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
                0,
                true
        );
        return toResponseWithoutQuestions(quizRepository.save(quiz));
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
        if (request.getIsActive() != null) {
            quiz.setIsActive(request.getIsActive());
        }
        quiz.setUpdatedAt(Instant.now());
        return toResponse(quizRepository.save(quiz));
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getDistinctTopics() {
        return quizRepository.findDistinctTopics();
    }

    public Quiz findQuiz(Long quizId) {
        return quizRepository.findById(quizId)
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND,
                        "Không tìm thấy bài trắc nghiệm với ID: " + quizId));
    }

    private QuizResponse toResponse(Quiz quiz) {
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
                                    .isCorrect(opt.getIsCorrect())
                                    .orderIndex(opt.getOrderIndex())
                                    .explanation(opt.getExplanation())
                                    .build())
                            .toList();

                    return QuizQuestionResponse.builder()
                            .id(q.getId())
                            .content(q.getContent())
                            .codeSnippet(q.getCodeSnippet())
                            .shortAnswer(q.getShortAnswer())
                            .referencesUrl(q.getReferencesUrl())
                            .explanation(q.getExplanation())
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
                .isActive(quiz.getIsActive())
                .createdAt(quiz.getCreatedAt())
                .updatedAt(quiz.getUpdatedAt())
                .questions(new ArrayList<>())
                .build();
    }
}