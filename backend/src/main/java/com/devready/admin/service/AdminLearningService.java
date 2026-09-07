package com.devready.admin.service;

import com.devready.admin.dto.request.AdminFlashcardRequest;
import com.devready.admin.dto.request.AdminQuizQuestionRequest;
import com.devready.admin.dto.response.AdminFlashcardResponse;
import com.devready.admin.dto.response.AdminQuizQuestionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminLearningService {

    // Flashcards
    Page<AdminFlashcardResponse> getFlashcards(String tech, String level, Pageable pageable);

    AdminFlashcardResponse createFlashcard(AdminFlashcardRequest request);

    AdminFlashcardResponse updateFlashcard(UUID id, AdminFlashcardRequest request);

    void deleteFlashcard(UUID id);

    // Quizzes & Question Bank
    Page<AdminQuizQuestionResponse> getQuizQuestions(String tech, String level, Pageable pageable);

    AdminQuizQuestionResponse createQuizQuestion(AdminQuizQuestionRequest request);

    AdminQuizQuestionResponse updateQuizQuestion(UUID id, AdminQuizQuestionRequest request);

    void deleteQuizQuestion(UUID id);
}
