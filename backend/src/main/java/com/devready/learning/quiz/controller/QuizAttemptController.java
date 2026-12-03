package com.devready.learning.quiz.controller;

import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import com.devready.learning.quiz.enums.QuizMode;
import com.devready.learning.quiz.dto.request.QuizAnswerRequest;
import com.devready.learning.quiz.dto.request.SubmitQuizRequest;
import com.devready.learning.quiz.dto.response.QuizAttemptHistoryResponse;
import com.devready.learning.quiz.dto.response.QuizAttemptResponse;
import com.devready.learning.quiz.dto.response.QuizResultResponse;
import com.devready.learning.quiz.dto.response.WrongQuizQuestionResponse;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/quiz-attempts")
@RequiredArgsConstructor
@Tag(name = "Quiz Attempts", description = "API bắt đầu, lưu tiến độ và nộp bài Quiz")
public class QuizAttemptController {

    private final QuizAttemptService quizAttemptService;

    @PostMapping("/{quizId}/start")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Bắt đầu một lượt làm Quiz (chọn chế độ PRACTICE hoặc EXAM)")
    public ResponseEntity<ApiResponse<QuizAttemptResponse>> startAttempt(
            @PathVariable Long quizId,
            @RequestParam(defaultValue = "EXAM") QuizMode mode) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        QuizAttemptResponse response = quizAttemptService.startAttempt(candidateId, quizId, mode);
        return ResponseEntity.ok(ApiResponse.ok(response, "Bắt đầu làm Quiz thành công"));
    }

    @PutMapping("/{attemptId}/answers")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lưu câu trả lời cho một câu hỏi trong lượt làm bài")
    public ResponseEntity<ApiResponse<QuizAttemptResponse.SavedAnswerItem>> saveAnswer(
            @PathVariable Long attemptId,
            @Valid @RequestBody QuizAnswerRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        QuizAttemptResponse.SavedAnswerItem response = quizAttemptService.saveAnswer(candidateId, attemptId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lưu đáp án thành công"));
    }

    @PostMapping("/{attemptId}/submit")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Nộp bài Quiz và nhận kết quả chấm điểm")
    public ResponseEntity<ApiResponse<QuizResultResponse>> submitAttempt(
            @PathVariable Long attemptId,
            @Valid @RequestBody(required = false) SubmitQuizRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        QuizResultResponse response = quizAttemptService.submitAttempt(candidateId, attemptId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Nộp bài Quiz thành công"));
    }

    @GetMapping("/{attemptId}/result")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Xem lại kết quả chi tiết của lượt làm bài Quiz đã hoàn thành")
    public ResponseEntity<ApiResponse<QuizResultResponse>> getAttemptResult(@PathVariable Long attemptId) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        QuizResultResponse response = quizAttemptService.getAttemptResult(candidateId, attemptId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lấy kết quả bài Quiz thành công"));
    }

    @GetMapping("/my-history")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy lịch sử làm bài Quiz của ứng viên hiện tại (lọc theo quizId nếu có)")
    public ResponseEntity<ApiResponse<List<QuizAttemptHistoryResponse>>> getMyHistory(
            @RequestParam(required = false) Long quizId) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        List<QuizAttemptHistoryResponse> response = quizAttemptService.getMyHistory(candidateId, quizId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lấy lịch sử làm bài Quiz thành công"));
    }

    @GetMapping("/wrong-questions")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách các câu hỏi Quiz ứng viên từng trả lời sai để ôn tập lại (Wrong Answer Bank)")
    public ResponseEntity<ApiResponse<List<WrongQuizQuestionResponse>>> getWrongQuestions() {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(quizAttemptService.getWrongQuestions(candidateId)));
    }
}