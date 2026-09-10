package com.devready.learning.quiz.controller;

import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptHistoryResponse;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;
import com.devready.learning.quiz.service.QuizAttemptService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/quiz-attempts")
@RequiredArgsConstructor
@Tag(name = "Quiz Attempts", description = "API bắt đầu và nộp bài Quiz")
public class QuizAttemptController {

    private final QuizAttemptService quizAttemptService;

    @PostMapping("/{quizId}/start")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Bắt đầu một lần làm Quiz")
    public ResponseEntity<ApiResponse<QuizAttemptResponse>> startAttempt(@PathVariable UUID quizId) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        QuizAttemptResponse response = quizAttemptService.startAttempt(candidateId, quizId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Bắt đầu làm Quiz thành công"));
    }

    @PostMapping("/{attemptId}/submit")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Nộp bài Quiz và tính điểm")
    public ResponseEntity<ApiResponse<QuizResultResponse>> submitAttempt(
            @PathVariable UUID attemptId, @Valid @RequestBody SubmitQuizRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        QuizResultResponse response = quizAttemptService.submitAttempt(candidateId, attemptId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Nộp bài Quiz thành công"));
    }

    @GetMapping("/my-history")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy lịch sử làm bài Quiz của ứng viên hiện tại")
    public ResponseEntity<ApiResponse<List<QuizAttemptHistoryResponse>>> getMyHistory() {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        List<QuizAttemptHistoryResponse> response = quizAttemptService.getMyHistory(candidateId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lấy lịch sử làm bài Quiz thành công"));
    }
}