package com.devready.admin.controller;

import com.devready.admin.dto.response.AdminCvEvaluationDetailResponse;
import com.devready.admin.dto.response.AdminCvEvaluationResponse;
import com.devready.admin.service.AdminCvEvaluationService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/admin/cv-evaluations")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin CV Evaluations", description = "API quản lý các lượt phân tích CV và báo cáo ATS cho Quản trị viên")
public class AdminCvEvaluationController {

    private final AdminCvEvaluationService adminCvEvaluationService;

    @GetMapping
    @Operation(summary = "Lấy danh sách các lượt phân tích CV có phân trang, tìm kiếm và lọc")
    public ResponseEntity<ApiResponse<Page<AdminCvEvaluationResponse>>> getCvEvaluations(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String level,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("analyzedAt").descending());
        Page<AdminCvEvaluationResponse> response = adminCvEvaluationService.getCvEvaluations(search, position, level, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy chi tiết báo cáo phân tích ATS chuyên sâu của CV")
    public ResponseEntity<ApiResponse<AdminCvEvaluationDetailResponse>> getCvEvaluationDetail(@PathVariable UUID id) {
        AdminCvEvaluationDetailResponse response = adminCvEvaluationService.getCvEvaluationDetail(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa lượt phân tích CV")
    public ResponseEntity<ApiResponse<Void>> deleteCvEvaluation(@PathVariable UUID id) {
        adminCvEvaluationService.deleteCvEvaluation(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa lượt phân tích CV thành công"));
    }
}
