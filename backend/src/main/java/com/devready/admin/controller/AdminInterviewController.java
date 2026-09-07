package com.devready.admin.controller;

import com.devready.admin.dto.response.AdminInterviewDetailResponse;
import com.devready.admin.dto.response.AdminInterviewSessionResponse;
import com.devready.admin.service.AdminInterviewService;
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
@RequestMapping("/admin/interviews")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Interviews", description = "API quản lý các buổi phỏng vấn AI cho Quản trị viên")
public class AdminInterviewController {

    private final AdminInterviewService adminInterviewService;

    @GetMapping
    @Operation(summary = "Lấy danh sách các phiên phỏng vấn có phân trang và lọc")
    public ResponseEntity<ApiResponse<Page<AdminInterviewSessionResponse>>> getInterviewSessions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String position,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<AdminInterviewSessionResponse> response = adminInterviewService.getInterviewSessions(search, status, position, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy chi tiết biên bản hỏi đáp và đánh giá AI của buổi phỏng vấn")
    public ResponseEntity<ApiResponse<AdminInterviewDetailResponse>> getSessionDetail(@PathVariable UUID id) {
        AdminInterviewDetailResponse response = adminInterviewService.getSessionDetail(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa phiên phỏng vấn")
    public ResponseEntity<ApiResponse<Void>> deleteSession(@PathVariable UUID id) {
        adminInterviewService.deleteSession(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa phiên phỏng vấn thành công"));
    }
}
