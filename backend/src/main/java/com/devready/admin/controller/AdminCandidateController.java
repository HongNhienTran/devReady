package com.devready.admin.controller;

import com.devready.admin.dto.request.UpdateCandidateStatusRequest;
import com.devready.admin.dto.request.SendReengageEmailRequest;
import com.devready.admin.dto.response.AdminCandidateDetailResponse;
import com.devready.admin.dto.response.AdminCandidateResponse;
import com.devready.admin.service.AdminCandidateService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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
@RequestMapping("/admin/candidates")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Candidates", description = "API quản lý ứng viên cho Quản trị viên")
public class AdminCandidateController {

    private final AdminCandidateService adminCandidateService;

    @GetMapping
    @Operation(summary = "Lấy danh sách ứng viên có phân trang, tìm kiếm và lọc")
    public ResponseEntity<ApiResponse<Page<AdminCandidateResponse>>> getCandidates(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String career,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<AdminCandidateResponse> response = adminCandidateService.getCandidates(search, status, career, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy chi tiết hồ sơ, lịch sử phỏng vấn và CV của ứng viên")
    public ResponseEntity<ApiResponse<AdminCandidateDetailResponse>> getCandidateDetail(@PathVariable UUID id) {
        AdminCandidateDetailResponse response = adminCandidateService.getCandidateDetail(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Khóa hoặc mở khóa tài khoản ứng viên")
    public ResponseEntity<ApiResponse<AdminCandidateResponse>> updateCandidateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateCandidateStatusRequest request) {
        AdminCandidateResponse response = adminCandidateService.updateCandidateStatus(id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật trạng thái ứng viên thành công"));
    }


    @PostMapping("/send-reengage-email")
    @Operation(summary = "Gửi email kích cầu/mời sử dụng ứng dụng tới ứng viên")
    public ResponseEntity<ApiResponse<Void>> sendReengageEmail(@Valid @RequestBody SendReengageEmailRequest request) {
        adminCandidateService.sendReengageEmail(request);
        return ResponseEntity.ok(ApiResponse.ok(null, "Gửi email kích cầu thành công"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Khóa tài khoản ứng viên")
    public ResponseEntity<ApiResponse<Void>> deleteCandidate(@PathVariable UUID id) {
        adminCandidateService.deleteCandidate(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Khóa tài khoản thành công"));
    }
}
