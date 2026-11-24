package com.devready.admin.controller;

import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.dto.response.AdminQuestionBankResponse;
import com.devready.admin.dto.response.AdminQuestionBankSummaryResponse;
import com.devready.admin.service.AdminQuestionBankService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/admin/question-bank")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Question Bank", description = "API quản lý ngân hàng câu hỏi phỏng vấn chuẩn hóa cho Quản trị viên")
public class AdminQuestionBankController {

    private final AdminQuestionBankService questionBankService;

    @GetMapping
    @Operation(summary = "Lấy danh sách câu hỏi phỏng vấn phân trang (20 câu/trang, chỉ trả trường tóm tắt)")
    public ResponseEntity<ApiResponse<Page<AdminQuestionBankSummaryResponse>>> getQuestions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String questionType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<AdminQuestionBankSummaryResponse> response = questionBankService.getQuestions(
                search, position, level, category, questionType, page, size
        );
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/stats")
    @Operation(summary = "Lấy số liệu thống kê ngân hàng câu hỏi")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getQuestionBankStats() {
        Map<String, Object> stats = questionBankService.getQuestionBankStats();
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Xem chi tiết đầy đủ một câu hỏi phỏng vấn (gồm sampleAnswer, codeExamples, expectedKeywords)")
    public ResponseEntity<ApiResponse<AdminQuestionBankResponse>> getQuestionById(@PathVariable UUID id) {
        AdminQuestionBankResponse response = questionBankService.getQuestionById(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping
    @Operation(summary = "Thêm mới câu hỏi vào ngân hàng phỏng vấn")
    public ResponseEntity<ApiResponse<AdminQuestionBankResponse>> createQuestion(
            @Valid @RequestBody AdminQuestionBankRequest request
    ) {
        AdminQuestionBankResponse response = questionBankService.createQuestion(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Thêm câu hỏi vào ngân hàng thành công"));
    }

    @PostMapping("/batch")
    @Operation(summary = "Import hàng loạt câu hỏi phỏng vấn từ dữ liệu Excel đã chuẩn hóa")
    public ResponseEntity<ApiResponse<AdminQuestionBankBatchImportResponse>> importQuestionsBatch(
            @Valid @RequestBody AdminQuestionBankBatchImportRequest request
    ) {
        AdminQuestionBankBatchImportResponse response = questionBankService.importQuestionsBatch(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Import danh sách câu hỏi phỏng vấn thành công"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật câu hỏi phỏng vấn")
    public ResponseEntity<ApiResponse<AdminQuestionBankResponse>> updateQuestion(
            @PathVariable UUID id,
            @Valid @RequestBody AdminQuestionBankRequest request
    ) {
        AdminQuestionBankResponse response = questionBankService.updateQuestion(id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật câu hỏi phỏng vấn thành công"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa câu hỏi khỏi ngân hàng")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable UUID id) {
        questionBankService.deleteQuestion(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa câu hỏi khỏi ngân hàng"));
    }
}
