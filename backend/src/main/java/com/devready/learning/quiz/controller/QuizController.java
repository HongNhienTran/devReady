package com.devready.learning.quiz.controller;

import com.devready.common.response.ApiResponse;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.service.QuizService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/quizzes")
@RequiredArgsConstructor
@Tag(name = "Quiz", description = "API quản lý và làm bài Quiz")
public class QuizController {

    private final QuizService quizService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách Quiz")
    public ResponseEntity<ApiResponse<Page<QuizResponse>>> getQuizzes(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.ok(quizService.getQuizzes(pageable)));
    }

    @GetMapping("/topics")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách các chủ đề (topics) của Quiz từ Database")
    public ResponseEntity<ApiResponse<List<String>>> getDistinctTopics() {
        return ResponseEntity.ok(ApiResponse.ok(quizService.getDistinctTopics()));
    }

    @GetMapping("/{quizId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy chi tiết Quiz")
    public ResponseEntity<ApiResponse<QuizResponse>> getQuiz(@PathVariable UUID quizId) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.getQuiz(quizId)));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Tạo Quiz")
    public ResponseEntity<ApiResponse<QuizResponse>> createQuiz(@Valid @RequestBody CreateQuizRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(quizService.createQuiz(request), "Tạo Quiz thành công"));
    }

    @PutMapping("/{quizId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Cập nhật Quiz")
    public ResponseEntity<ApiResponse<QuizResponse>> updateQuiz(
            @PathVariable UUID quizId, @Valid @RequestBody UpdateQuizRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.updateQuiz(quizId, request), "Cập nhật Quiz thành công"));
    }
}