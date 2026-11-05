package com.devready.admin.controller;

import com.devready.admin.dto.response.AdminDashboardStatsResponse;
import com.devready.admin.service.AdminDashboardService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Dashboard", description = "API thống kê tổng quan hệ thống cho Quản trị viên")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping("/stats")
    @Operation(summary = "Lấy dữ liệu thống kê tổng quan sàn và các hoạt động gần đây")
    public ResponseEntity<ApiResponse<AdminDashboardStatsResponse>> getDashboardStats() {
        AdminDashboardStatsResponse stats = adminDashboardService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }

    @PostMapping("/zombie-sessions/cleanup")
    @Operation(summary = "Dọn dẹp các phiên phỏng vấn bị treo (chuyển sang CANCELLED)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cleanupZombieSessions() {
        int cleanedCount = adminDashboardService.cleanupZombieSessions();
        return ResponseEntity.ok(ApiResponse.ok(
                Map.of(
                        "cleanedCount", cleanedCount,
                        "message", "Đã dọn dẹp thành công " + cleanedCount + " phiên phỏng vấn bị treo."
                )
        ));
    }
}
