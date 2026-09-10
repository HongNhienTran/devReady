package com.devready.learning.quiz.service.impl;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizOptionResponse;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.entity.Quiz;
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
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<QuizResponse> getQuizzes(Pageable pageable) {
        return quizRepository.findAll(pageable).map(this::toResponseWithoutQuestions);
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResponse getQuiz(UUID quizId) {
        return toResponse(findQuiz(quizId));
    }

    @Override
    @Transactional
    public QuizResponse createQuiz(CreateQuizRequest request) {
        Instant now = Instant.now();
        Quiz quiz = new Quiz(null, request.getTitle(), request.getTopic(), request.getDuration(), now, now);
        return toResponse(quizRepository.save(quiz));
    }

    @Override
    @Transactional
    public QuizResponse updateQuiz(UUID quizId, UpdateQuizRequest request) {
        Quiz quiz = findQuiz(quizId);
        quiz.setTitle(request.getTitle());
        quiz.setTopic(request.getTopic());
        quiz.setDuration(request.getDuration());
        quiz.setUpdatedAt(Instant.now());
        return toResponse(quizRepository.save(quiz));
    }

    public Quiz findQuiz(UUID quizId) {
        return quizRepository.findById(quizId)
                .orElseThrow(() -> new BusinessException(ErrorCode.QUIZ_NOT_FOUND,
                        "Không tìm thấy bài trắc nghiệm với ID: " + quizId));
    }

    public QuizResponse toResponse(Quiz quiz) {
        List<QuizQuestionResponse> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quiz.getId())
                .stream()
                .map(this::toQuestionResponse)
                .toList();
        return toResponse(quiz, questions);
    }

    private QuizResponse toResponseWithoutQuestions(Quiz quiz) {
        return toResponse(quiz, List.of());
    }

    private QuizResponse toResponse(Quiz quiz, List<QuizQuestionResponse> questions) {
        return QuizResponse.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .topic(quiz.getTopic())
                .duration(quiz.getDuration())
                .createdAt(quiz.getCreatedAt())
                .updatedAt(quiz.getUpdatedAt())
                .questions(questions)
                .build();
    }

    public QuizQuestionResponse toQuestionResponse(QuizQuestion question) {
        List<QuizOptionResponse> options = optionRepository.findByQuestionIdOrderByOrderIndexAsc(question.getId())
                .stream()
                .map(option -> QuizOptionResponse.builder()
                        .id(option.getId())
                        .content(option.getContent())
                        .orderIndex(option.getOrderIndex())
                        .build())
                .toList();

        return QuizQuestionResponse.builder()
                .id(question.getId())
                .content(question.getContent())
                .explanation(question.getExplanation())
                .orderIndex(question.getOrderIndex())
                .options(options)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getDistinctTopics() {
        return quizRepository.findDistinctTopics();
    }
}