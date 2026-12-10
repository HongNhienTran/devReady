package com.devready.admin.controller;

import com.devready.admin.dto.request.AdminFlashcardRequest;
import com.devready.admin.dto.request.AdminFlashcardSetRequest;
import com.devready.admin.dto.request.AdminQuizQuestionRequest;
import com.devready.admin.dto.response.AdminFlashcardResponse;
import com.devready.admin.dto.response.AdminFlashcardSetResponse;
import com.devready.admin.dto.response.AdminQuizQuestionResponse;
import com.devready.admin.dto.response.FlashcardImportResponse;
import com.devready.admin.dto.response.QuizImportResponse;
import com.devready.admin.service.AdminQuizImportService;
import com.devready.admin.service.AdminLearningService;
import com.devready.common.response.ApiResponse;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/admin/learning")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Learning", description = "API quản lý Flashcards và Ngân hàng Câu hỏi Phỏng vấn")
public class AdminLearningController {

    private final AdminLearningService adminLearningService;
    private final AdminQuizImportService adminQuizImportService;

    @PostMapping(value = "/flashcard-sets/import", consumes = "multipart/form-data")
    @Operation(summary = "Import nhiều bộ flashcard từ file Excel")
    public ResponseEntity<ApiResponse<FlashcardImportResponse>> importFlashcards(
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.ok(adminLearningService.importFlashcards(file), "Import flashcard thành công"));
    }

    // ==========================================
    // 1. Flashcard Sets Management (Bộ thẻ - Tối thiểu 5 thẻ)
    // ==========================================

    @GetMapping("/flashcard-sets")
    @Operation(summary = "Lấy danh sách các bộ flashcard có phân trang, tìm kiếm, bộ lọc và sắp xếp")
    public ResponseEntity<ApiResponse<Page<AdminFlashcardSetResponse>>> getFlashcardSets(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String position,
            @RequestParam(defaultValue = "NEWEST") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AdminFlashcardSetResponse> response = adminLearningService.getFlashcardSets(search, topic, position, sort, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/flashcard-sets/filter-options")
    @Operation(summary = "Lấy các chủ đề và vị trí đang có của bộ flashcard")
    public ResponseEntity<ApiResponse<FlashcardFilterOptionsResponse>> getFlashcardFilterOptions() {
        return ResponseEntity.ok(ApiResponse.ok(adminLearningService.getFlashcardFilterOptions()));
    }

    @GetMapping("/flashcard-sets/{id}")
    @Operation(summary = "Lấy chi tiết một bộ flashcard và danh sách các thẻ bên trong")
    public ResponseEntity<ApiResponse<AdminFlashcardSetResponse>> getFlashcardSetDetail(@PathVariable Long id) {
        AdminFlashcardSetResponse response = adminLearningService.getFlashcardSetDetail(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/flashcard-sets")
    @Operation(summary = "Tạo bộ flashcard mới (yêu cầu tối thiểu 5 thẻ)")
    public ResponseEntity<ApiResponse<AdminFlashcardSetResponse>> createFlashcardSet(
            @Valid @RequestBody AdminFlashcardSetRequest request) {
        AdminFlashcardSetResponse response = adminLearningService.createFlashcardSet(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tạo bộ flashcard thành công"));
    }

    @PutMapping("/flashcard-sets/{id}")
    @Operation(summary = "Cập nhật bộ flashcard và các thẻ (yêu cầu tối thiểu 5 thẻ)")
    public ResponseEntity<ApiResponse<AdminFlashcardSetResponse>> updateFlashcardSet(
            @PathVariable Long id,
            @Valid @RequestBody AdminFlashcardSetRequest request) {
        AdminFlashcardSetResponse response = adminLearningService.updateFlashcardSet(id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật bộ flashcard thành công"));
    }

    @DeleteMapping("/flashcard-sets/{id}")
    @Operation(summary = "Xóa toàn bộ bộ flashcard và các thẻ bên trong")
    public ResponseEntity<ApiResponse<Void>> deleteFlashcardSet(@PathVariable Long id) {
        adminLearningService.deleteFlashcardSet(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa bộ flashcard thành công"));
    }

    // ==========================================
    // 2. Individual Flashcards Management
    // ==========================================

    @GetMapping("/flashcards")
    @Operation(summary = "Lấy danh sách các thẻ flashcard có phân trang")
    public ResponseEntity<ApiResponse<Page<AdminFlashcardResponse>>> getFlashcards(
            @RequestParam(required = false) String tech,
            @RequestParam(required = false) String level,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("sortOrder").ascending());
        Page<AdminFlashcardResponse> response = adminLearningService.getFlashcards(tech, level, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/flashcards/{id}")
    @Operation(summary = "Lấy chi tiết một thẻ flashcard")
    public ResponseEntity<ApiResponse<AdminFlashcardResponse>> getFlashcard(@PathVariable Long id) {
        AdminFlashcardResponse response = adminLearningService.getFlashcard(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/flashcards")
    @Operation(summary = "Tạo thẻ flashcard mới")
    public ResponseEntity<ApiResponse<AdminFlashcardResponse>> createFlashcard(@Valid @RequestBody AdminFlashcardRequest request) {
        AdminFlashcardResponse response = adminLearningService.createFlashcard(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tạo thẻ flashcard thành công"));
    }

    @PutMapping("/flashcards/{id}")
    @Operation(summary = "Cập nhật thẻ flashcard")
    public ResponseEntity<ApiResponse<AdminFlashcardResponse>> updateFlashcard(
            @PathVariable Long id,
            @Valid @RequestBody AdminFlashcardRequest request) {
        AdminFlashcardResponse response = adminLearningService.updateFlashcard(id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật thẻ flashcard thành công"));
    }

    @DeleteMapping("/flashcards/{id}")
    @Operation(summary = "Xóa thẻ flashcard")
    public ResponseEntity<ApiResponse<Void>> deleteFlashcard(@PathVariable Long id) {
        adminLearningService.deleteFlashcard(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa thẻ flashcard thành công"));
    }

    // ==========================================
    // 3. Quizzes & Question Bank Management
    // ==========================================

    @PostMapping(value = "/quizzes/import", consumes = "multipart/form-data")
    @Operation(summary = "Import nhiều bộ quiz (kèm câu hỏi và đáp án) từ file Excel, mỗi dòng là một đáp án")
    public ResponseEntity<ApiResponse<QuizImportResponse>> importQuizzes(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.ok(adminQuizImportService.importQuizzes(file), "Import quiz thành công"));
    }

    @GetMapping("/quizzes")
    @Operation(summary = "Lấy danh sách câu hỏi trắc nghiệm có phân trang, tìm kiếm và bộ lọc tại Backend")
    public ResponseEntity<ApiResponse<Page<AdminQuizQuestionResponse>>> getQuizQuestions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String tech,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String position,
            @RequestParam(required = false, defaultValue = "NEWEST") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Sort sortSpec = switch (sort != null ? sort.toUpperCase() : "NEWEST") {
            case "OLDEST" -> Sort.by(Sort.Order.asc("id"));
            case "QUESTION_AZ" -> Sort.by(Sort.Order.asc("content"), Sort.Order.desc("id"));
            case "QUESTION_ZA" -> Sort.by(Sort.Order.desc("content"), Sort.Order.desc("id"));
            default -> Sort.by(Sort.Order.desc("id"));
        };
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size), sortSpec);
        Page<AdminQuizQuestionResponse> response = adminLearningService.getQuizQuestions(
                search, tech, level, position, pageable
        );
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/quizzes/{id}")
    @Operation(summary = "Lấy chi tiết một câu hỏi trắc nghiệm kèm các đáp án")
    public ResponseEntity<ApiResponse<AdminQuizQuestionResponse>> getQuizQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(adminLearningService.getQuizQuestion(id)));
    }

    @PostMapping("/quizzes")
    @Operation(summary = "Thêm câu hỏi mới vào ngân hàng câu hỏi")
    public ResponseEntity<ApiResponse<AdminQuizQuestionResponse>> createQuizQuestion(@Valid @RequestBody AdminQuizQuestionRequest request) {
        AdminQuizQuestionResponse response = adminLearningService.createQuizQuestion(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tạo câu hỏi trắc nghiệm thành công"));
    }

    @PutMapping("/quizzes/{id}")
    @Operation(summary = "Cập nhật câu hỏi trắc nghiệm")
    public ResponseEntity<ApiResponse<AdminQuizQuestionResponse>> updateQuizQuestion(
            @PathVariable Long id,
            @Valid @RequestBody AdminQuizQuestionRequest request) {
        AdminQuizQuestionResponse response = adminLearningService.updateQuizQuestion(id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật câu hỏi thành công"));
    }

    @DeleteMapping("/quizzes/{id}")
    @Operation(summary = "Xóa câu hỏi khỏi ngân hàng câu hỏi")
    public ResponseEntity<ApiResponse<Void>> deleteQuizQuestion(@PathVariable Long id) {
        adminLearningService.deleteQuizQuestion(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa câu hỏi thành công"));
    }
}
