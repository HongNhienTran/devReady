package com.devready.learning.quiz.controller;

import com.devready.common.enums.Position;
import com.devready.common.enums.Role;
import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import com.devready.common.security.UserPrincipal;
import com.devready.learning.quiz.dto.request.QuizFilterRequest;
import com.devready.learning.quiz.enums.QuizAttemptFilter;
import com.devready.learning.quiz.enums.QuizSortOption;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.QuizQuestionRequestDto;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.service.QuizService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/quizzes")
@RequiredArgsConstructor
@Tag(name = "Quiz", description = "API quản lý và làm bài Quiz")
public class QuizController {

    private static final int MAX_PAGE_SIZE = 50;

    private final QuizService quizService;

    @GetMapping
    @Operation(summary = "Lấy danh sách Quiz: lọc theo từ khóa, chủ đề, vị trí, level, trạng thái làm bài và sắp xếp phía server")
    public ResponseEntity<ApiResponse<Page<QuizResponse>>> getQuizzes(
            @RequestParam(required = false) List<Position> targetPosition,
            @RequestParam(required = false) List<String> topic,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String attemptStatus,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage, safeSize, QuizSortOption.fromParam(sort).toSort());

        QuizFilterRequest filter = QuizFilterRequest.builder()
                .search(search)
                .topics(topic)
                .targetPositions(targetPosition)
                .level(level)
                .attemptStatus(QuizAttemptFilter.fromParam(attemptStatus))
                .candidateId(SecurityUtils.getCurrentUserPrincipal().map(UserPrincipal::getId).orElse(null))
                .build();
        return ResponseEntity.ok(ApiResponse.ok(quizService.getQuizzes(filter, pageable)));
    }

    @GetMapping("/topics")
    @Operation(summary = "Lấy danh sách chủ đề (topics) của các Quiz đang hoạt động")
    public ResponseEntity<ApiResponse<List<String>>> getDistinctTopics() {
        return ResponseEntity.ok(ApiResponse.ok(quizService.getDistinctTopics()));
    }

    @GetMapping("/levels")
    @Operation(summary = "Lấy danh sách mức độ (level) của các Quiz đang hoạt động")
    public ResponseEntity<ApiResponse<List<String>>> getDistinctLevels() {
        return ResponseEntity.ok(ApiResponse.ok(quizService.getDistinctLevels()));
    }

    @GetMapping("/{quizId}")
    @Operation(summary = "Lấy chi tiết Quiz (đáp án chỉ trả về cho ADMIN)")
    public ResponseEntity<ApiResponse<QuizResponse>> getQuiz(@PathVariable Long quizId) {
        boolean isAdmin = SecurityUtils.getCurrentUserPrincipal()
                .map(p -> p.getRole() == Role.ADMIN)
                .orElse(false);
        return ResponseEntity.ok(ApiResponse.ok(quizService.getQuiz(quizId, isAdmin)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Tạo Quiz mới (Admin)")
    public ResponseEntity<ApiResponse<QuizResponse>> createQuiz(@Valid @RequestBody CreateQuizRequest request) {
        QuizResponse response = quizService.createQuiz(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Tạo bài trắc nghiệm thành công"));
    }

    @PutMapping("/{quizId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cập nhật thông tin Quiz (Admin)")
    public ResponseEntity<ApiResponse<QuizResponse>> updateQuiz(
            @PathVariable Long quizId,
            @Valid @RequestBody UpdateQuizRequest request) {
        QuizResponse response = quizService.updateQuiz(quizId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật bài trắc nghiệm thành công"));
    }

    @DeleteMapping("/{quizId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Xóa bài trắc nghiệm (Admin)")
    public ResponseEntity<ApiResponse<Void>> deleteQuiz(@PathVariable Long quizId) {
        quizService.deleteQuiz(quizId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa bài trắc nghiệm thành công"));
    }

    @PutMapping("/questions/{questionId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cập nhật câu hỏi trắc nghiệm (Admin)")
    public ResponseEntity<ApiResponse<QuizQuestionResponse>> updateQuestion(
            @PathVariable Long questionId,
            @Valid @RequestBody QuizQuestionRequestDto request) {
        QuizQuestionResponse response = quizService.updateQuestion(questionId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật câu hỏi thành công"));
    }

    @DeleteMapping("/questions/{questionId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Xóa câu hỏi trắc nghiệm (Admin)")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable Long questionId) {
        quizService.deleteQuestion(questionId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa câu hỏi thành công"));
    }
}