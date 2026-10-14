package com.devready.learning.progress.controller;

import com.devready.common.response.ApiResponse;
import com.devready.learning.progress.dto.request.LearningProgressUpdateRequest;
import com.devready.learning.progress.dto.response.LearningProgressResponse;
import com.devready.learning.progress.service.LearningProgressService;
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
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/learning/progress")
@RequiredArgsConstructor
@Tag(name = "Learning Progress", description = "API quản lý tiến độ học tập của ứng viên")
public class LearningProgressController {

    private final LearningProgressService learningProgressService;

    @GetMapping("/{candidateId}")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Lấy tiến độ học tập của ứng viên")
    public ResponseEntity<ApiResponse<LearningProgressResponse>> getLearningProgress(@PathVariable UUID candidateId) {
        return ResponseEntity.ok(ApiResponse.ok(learningProgressService.getLearningProgress(candidateId)));
    }

    @PostMapping("/{candidateId}")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Tạo tiến độ học tập ban đầu cho ứng viên")
    public ResponseEntity<ApiResponse<LearningProgressResponse>> createLearningProgress(@PathVariable UUID candidateId) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created(learningProgressService.createLearningProgress(candidateId), "Tạo tiến độ học tập thành công"));
    }

    @PutMapping("/{candidateId}")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('ADMIN')")
    @Operation(summary = "Cập nhật tiến độ học tập của ứng viên")
    public ResponseEntity<ApiResponse<LearningProgressResponse>> updateLearningProgress(
            @PathVariable UUID candidateId,
            @Valid @RequestBody LearningProgressUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                learningProgressService.updateLearningProgress(candidateId, request),
                "Cập nhật tiến độ học tập thành công"));
    }
}
