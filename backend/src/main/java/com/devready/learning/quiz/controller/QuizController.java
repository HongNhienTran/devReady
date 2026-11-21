package com.devready.learning.quiz.controller;

import com.devready.common.enums.Position;
import com.devready.common.response.ApiResponse;
import com.devready.learning.quiz.dto.request.CreateQuizRequest;
import com.devready.learning.quiz.dto.request.QuizQuestionRequestDto;
import com.devready.learning.quiz.dto.request.UpdateQuizRequest;
import com.devready.learning.quiz.dto.response.QuizQuestionResponse;
import com.devready.learning.quiz.dto.response.QuizResponse;
import com.devready.learning.quiz.loader.QuizDataLoader;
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

    private final QuizService quizService;
    private final QuizDataLoader quizDataLoader;

    @GetMapping
    @Operation(summary = "Lấy danh sách Quiz với bộ lọc theo Vị trí, Topic, Level và Từ khóa")
    public ResponseEntity<ApiResponse<Page<QuizResponse>>> getQuizzes(
            @RequestParam(required = false) Position targetPosition,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.ok(quizService.getQuizzes(targetPosition, topic, level, search, pageable)));
    }

    @GetMapping("/topics")
    @Operation(summary = "Lấy danh sách các chủ đề (topics) của Quiz từ Database")
    public ResponseEntity<ApiResponse<List<String>>> getDistinctTopics() {
        return ResponseEntity.ok(ApiResponse.ok(quizService.getDistinctTopics()));
    }

    @GetMapping("/{quizId}")
    @Operation(summary = "Lấy chi tiết Quiz")
    public ResponseEntity<ApiResponse<QuizResponse>> getQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.ok(quizService.getQuiz(quizId)));
    }

    @PostMapping("/sync")
    @Operation(summary = "Đồng bộ nạp lại toàn bộ câu hỏi trắc nghiệm từ JSON vào Database")
    public ResponseEntity<ApiResponse<Integer>> syncQuizData() {
        int total = quizDataLoader.seedQuizzesFromResources();
        return ResponseEntity.ok(ApiResponse.ok(total, "Đồng bộ nạp " + total + " câu hỏi trắc nghiệm thành công"));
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
            @RequestBody QuizQuestionRequestDto request) {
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