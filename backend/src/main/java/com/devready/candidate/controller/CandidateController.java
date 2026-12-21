package com.devready.candidate.controller;

import com.devready.candidate.dto.request.GenerateRoadmapRequest;
import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.dto.response.CandidateReadinessResponse;
import com.devready.candidate.dto.response.CandidateRoadmapResponse;
import com.devready.candidate.service.CandidateService;
import com.devready.common.enums.Position;
import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/candidates")
@RequiredArgsConstructor
@Tag(name = "Candidate", description = "Các API quản lý hồ sơ và thiết lập mục tiêu nghề nghiệp của ứng viên")
public class CandidateController {

    private final CandidateService candidateService;

    @GetMapping("/profile")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Lấy thông tin hồ sơ chi tiết của ứng viên hiện tại")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> getProfile() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CandidateProfileResponse response = candidateService.getProfile(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Cập nhật thông tin cá nhân, tiểu sử, học vấn, kinh nghiệm của ứng viên")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CandidateProfileResponse response = candidateService.updateProfile(currentUserId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Cập nhật hồ sơ thành công"));
    }

    @PutMapping("/career-goals")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Thiết lập hoặc cập nhật mục tiêu nghề nghiệp (Chuyên ngành & Vị trí ứng tuyển)")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> setCareerGoals(@Valid @RequestBody SetCareerGoalRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        CandidateProfileResponse response = candidateService.setCareerGoals(currentUserId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Thiết lập mục tiêu nghề nghiệp thành công"));
    }

    @GetMapping("/me/readiness")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Lấy chỉ số sẵn sàng ứng tuyển (Job Readiness) theo vị trí và nhiệm vụ gợi ý hôm nay")
    public ResponseEntity<ApiResponse<CandidateReadinessResponse>> getReadinessOverview(
            @RequestParam(value = "position", required = false) Position position) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(candidateService.getReadinessOverview(currentUserId, position)));
    }

    @PostMapping("/me/roadmap")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Sinh lộ trình học tập & chuẩn bị phỏng vấn cá nhân hóa từ CV và JD (không lưu DB)")
    public ResponseEntity<ApiResponse<CandidateRoadmapResponse>> generateRoadmap(
            @Valid @RequestBody GenerateRoadmapRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(candidateService.generateRoadmap(currentUserId, request)));
    }
}
