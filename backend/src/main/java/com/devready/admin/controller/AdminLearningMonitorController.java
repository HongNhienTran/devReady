package com.devready.admin.controller;

import com.devready.admin.dto.response.AdminLearnerDetailResponse;
import com.devready.admin.dto.response.AdminLearnerProgressResponse;
import com.devready.admin.dto.response.AdminLearningMonitorStatsResponse;
import com.devready.admin.service.AdminLearningMonitorService;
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
@RequestMapping("/admin/learning-monitor")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Learning Monitor", description = "API Giám sát Hoạt động và Tiến độ Học tập của Ứng viên")
public class AdminLearningMonitorController {

    private final AdminLearningMonitorService adminLearningMonitorService;

    @GetMapping("/stats")
    @Operation(summary = "Lấy các chỉ số KPI thống kê học tập tổng quan (Flashcards, Quizzes, Streak, Tỉ lệ ghi nhớ)")
    public ResponseEntity<ApiResponse<AdminLearningMonitorStatsResponse>> getMonitorStats() {
        AdminLearningMonitorStatsResponse response = adminLearningMonitorService.getMonitorStats();
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/learners")
    @Operation(summary = "Lấy danh sách học viên có phân trang, tìm kiếm, lọc theo chuỗi streak và vị trí mục tiêu")
    public ResponseEntity<ApiResponse<Page<AdminLearnerProgressResponse>>> getLearners(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String streakFilter,
            @RequestParam(required = false, defaultValue = "ALL") String positionFilter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("updatedAt").descending());
        Page<AdminLearnerProgressResponse> response = adminLearningMonitorService.getLearners(search, streakFilter, positionFilter, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/learners/{candidateId}")
    @Operation(summary = "Lấy chi tiết nhật ký học tập của một học viên (Heatmap 28 ngày, bộ thẻ đã học, bài thi quiz)")
    public ResponseEntity<ApiResponse<AdminLearnerDetailResponse>> getLearnerDetail(@PathVariable UUID candidateId) {
        AdminLearnerDetailResponse response = adminLearningMonitorService.getLearnerDetail(candidateId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
