package com.devready.resume.controller;

import com.devready.ai.cv.dto.CvStructuredContentDto;
import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import com.devready.resume.dto.request.EvaluateCvRequest;
import com.devready.resume.dto.request.OptimizeBulletRequest;
import com.devready.resume.dto.request.ReEvaluateCvRequest;
import com.devready.resume.dto.response.CvAnalysisResponse;
import com.devready.resume.dto.response.CvDataResponse;
import com.devready.resume.dto.response.CvResponse;
import com.devready.resume.dto.response.OptimizeBulletResponse;
import com.devready.resume.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/resumes")
@RequiredArgsConstructor
@Tag(name = "Resume & ATS", description = "Các API quản lý tệp CV, bóc tách văn bản với Apache Tika và đánh giá chuẩn ATS bằng AI")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Tải tệp CV lên (PDF / DOCX), tự động bóc tách text và lưu trữ trên MinIO")
    public ResponseEntity<ApiResponse<CvResponse>> uploadResume(@RequestParam("file") MultipartFile file) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvResponse response = resumeService.uploadResume(currentUserId, file);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tải lên và bóc tách CV thành công"));
    }

    @PostMapping("/{id}/evaluate")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Kích hoạt AI đánh giá và chấm điểm ATS đối soát theo vị trí, cấp bậc mục tiêu")
    public ResponseEntity<ApiResponse<CvAnalysisResponse>> evaluateResume(
            @PathVariable("id") UUID cvId,
            @Valid @RequestBody EvaluateCvRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvAnalysisResponse response = resumeService.evaluateResume(currentUserId, cvId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đánh giá điểm ATS thành công"));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách tất cả các CV đã tải lên của ứng viên hiện tại")
    public ResponseEntity<ApiResponse<List<CvResponse>>> getCandidateResumes() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        List<CvResponse> response = resumeService.getCandidateResumes(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}/data")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Xem dữ liệu văn bản bóc tách nguyên bản từ tệp CV")
    public ResponseEntity<ApiResponse<CvDataResponse>> getCvData(@PathVariable("id") UUID cvId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvDataResponse response = resumeService.getCvData(currentUserId, cvId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}/analyses")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Xem lịch sử các lần chấm điểm và báo cáo ATS của một CV cụ thể")
    public ResponseEntity<ApiResponse<List<CvAnalysisResponse>>> getCvAnalyses(@PathVariable("id") UUID cvId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        List<CvAnalysisResponse> response = resumeService.getCvAnalyses(currentUserId, cvId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/analyses/history")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy toàn bộ lịch sử tất cả các lần phân tích CV của ứng viên hiện tại")
    public ResponseEntity<ApiResponse<List<CvAnalysisResponse>>> getCandidateAnalysisHistory() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        List<CvAnalysisResponse> response = resumeService.getCandidateAnalysisHistory(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/{id}/default")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Đặt CV làm hồ sơ mặc định để ứng tuyển và phỏng vấn giả lập")
    public ResponseEntity<ApiResponse<CvResponse>> setDefaultCv(@PathVariable("id") UUID cvId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvResponse response = resumeService.setDefaultCv(currentUserId, cvId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đã đặt làm CV mặc định thành công"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Xóa tệp CV khỏi hệ thống và MinIO Object Storage")
    public ResponseEntity<ApiResponse<Void>> deleteCv(@PathVariable("id") UUID cvId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        resumeService.deleteCv(currentUserId, cvId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa CV thành công"));
    }

    @GetMapping("/{id}/structured")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy nội dung cấu trúc của CV để hiển thị trong Trình chỉnh sửa trực tiếp (Live CV Editor)")
    public ResponseEntity<ApiResponse<CvStructuredContentDto>> getStructuredCv(@PathVariable("id") UUID cvId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvStructuredContentDto response = resumeService.getStructuredCv(currentUserId, cvId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/{id}/structured")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Cập nhật và lưu nội dung CV đã chỉnh sửa từ Trình chỉnh sửa trực tiếp")
    public ResponseEntity<ApiResponse<CvStructuredContentDto>> updateStructuredCv(
            @PathVariable("id") UUID cvId,
            @RequestBody CvStructuredContentDto structuredContent) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvStructuredContentDto response = resumeService.updateStructuredCv(currentUserId, cvId, structuredContent);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đã lưu nội dung CV thành công"));
    }

    @PostMapping("/{id}/re-evaluate")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Chấm điểm lại CV trực tiếp sau khi chỉnh sửa hoặc áp dụng gợi ý của AI")
    public ResponseEntity<ApiResponse<CvAnalysisResponse>> reEvaluateResume(
            @PathVariable("id") UUID cvId,
            @Valid @RequestBody ReEvaluateCvRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CvAnalysisResponse response = resumeService.reEvaluateStructuredCv(currentUserId, cvId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Chấm điểm lại CV thành công"));
    }

    @PostMapping("/optimize-bullet")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Dùng AI tối ưu câu mô tả kinh nghiệm/dự án theo chuẩn ATS và JD")
    public ResponseEntity<ApiResponse<OptimizeBulletResponse>> optimizeBullet(
            @Valid @RequestBody OptimizeBulletRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(resumeService.optimizeBullet(request)));
    }
}
