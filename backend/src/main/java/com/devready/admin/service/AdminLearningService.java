package com.devready.admin.service;

import com.devready.admin.dto.request.AdminFlashcardRequest;
import com.devready.admin.dto.request.AdminFlashcardSetRequest;
import com.devready.admin.dto.request.AdminQuizQuestionRequest;
import com.devready.admin.dto.response.AdminFlashcardResponse;
import com.devready.admin.dto.response.AdminFlashcardSetResponse;
import com.devready.admin.dto.response.AdminQuizQuestionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;
import com.devready.admin.dto.response.FlashcardImportResponse;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;

public interface AdminLearningService {

    FlashcardImportResponse importFlashcards(MultipartFile file);

    // Flashcard Sets (Quản lý theo bộ thẻ - tối thiểu 5 thẻ)
    Page<AdminFlashcardSetResponse> getFlashcardSets(String search, String topic, String position, String sort,
            Pageable pageable);

    FlashcardFilterOptionsResponse getFlashcardFilterOptions();

    AdminFlashcardSetResponse getFlashcardSetDetail(Long id);

    AdminFlashcardSetResponse createFlashcardSet(AdminFlashcardSetRequest request);

    AdminFlashcardSetResponse updateFlashcardSet(Long id, AdminFlashcardSetRequest request);

    void deleteFlashcardSet(Long id);

    // Individual Flashcards (Tương thích)
    Page<AdminFlashcardResponse> getFlashcards(String tech, String level, Pageable pageable);

    AdminFlashcardResponse getFlashcard(Long id);

    AdminFlashcardResponse createFlashcard(AdminFlashcardRequest request);

    AdminFlashcardResponse updateFlashcard(Long id, AdminFlashcardRequest request);

    void deleteFlashcard(Long id);

    // Quản lý câu hỏi trắc nghiệm QuizQuestion & QuizOption
    Page<AdminQuizQuestionResponse> getQuizQuestions(
            String search,
            String tech,
            String level,
            String position,
            Pageable pageable
    );

    AdminQuizQuestionResponse getQuizQuestion(Long id);

    AdminQuizQuestionResponse createQuizQuestion(AdminQuizQuestionRequest request);

    AdminQuizQuestionResponse updateQuizQuestion(Long id, AdminQuizQuestionRequest request);

    void deleteQuizQuestion(Long id);
}
