package com.devready.admin.controller;

import com.devready.admin.dto.request.AdminSampleJdRequest;
import com.devready.admin.dto.response.AdminSampleJdResponse;
import com.devready.admin.service.AdminSampleJdService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admin/sample-jds")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Sample JDs", description = "API quản lý kho mô tả công việc mẫu (JD mẫu) cho Quản trị viên")
public class AdminSampleJdController {

    private final AdminSampleJdService adminSampleJdService;

    @GetMapping
    @Operation(summary = "Lấy danh sách JD mẫu có hỗ trợ tìm kiếm và lọc")
    public ResponseEntity<ApiResponse<List<AdminSampleJdResponse>>> getAllSampleJds(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) Boolean isActive) {
        List<AdminSampleJdResponse> response = adminSampleJdService.getAllSampleJds(search, position, level, isActive);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping
    @Operation(summary = "Tạo mới một JD mẫu")
    public ResponseEntity<ApiResponse<AdminSampleJdResponse>> createSampleJd(
            @Valid @RequestBody AdminSampleJdRequest request) {
        AdminSampleJdResponse response = adminSampleJdService.createSampleJd(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tạo JD mẫu thành công"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin JD mẫu")
    public ResponseEntity<ApiResponse<AdminSampleJdResponse>> updateSampleJd(
            @PathVariable UUID id,
            @Valid @RequestBody AdminSampleJdRequest request) {
        AdminSampleJdResponse response = adminSampleJdService.updateSampleJd(id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật JD mẫu thành công"));
    }

    @PatchMapping("/{id}/toggle-active")
    @Operation(summary = "Bật/Tắt trạng thái hiển thị JD mẫu cho ứng viên")
    public ResponseEntity<ApiResponse<AdminSampleJdResponse>> toggleActive(@PathVariable UUID id) {
        AdminSampleJdResponse response = adminSampleJdService.toggleActive(id);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật trạng thái hiển thị thành công"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa một JD mẫu khỏi hệ thống")
    public ResponseEntity<ApiResponse<Void>> deleteSampleJd(@PathVariable UUID id) {
        adminSampleJdService.deleteSampleJd(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa JD mẫu thành công"));
    }
}

