package com.devready.admin.controller;

import com.devready.admin.dto.response.AdminAiInsightsResponse;
import com.devready.admin.dto.response.AdminAiQuestionDraftResponse;
import com.devready.admin.dto.response.AdminQuestionDuplicateResponse;
import com.devready.admin.service.AdminAiService;
import com.devready.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/ai")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin AI Insights & Copilot", description = "Phân tích xu hướng hệ thống, phát hiện lỗ hổng tri thức và hỗ trợ biên soạn câu hỏi")
public class AdminAiController {

    private final AdminAiService adminAiService;

    @GetMapping("/insights")
    @Operation(summary = "Phân tích xu hướng hệ thống & phát hiện lỗ hổng kỹ năng/nội dung")
    public ResponseEntity<ApiResponse<AdminAiInsightsResponse>> getSystemInsights() {
        return ResponseEntity.ok(ApiResponse.ok(adminAiService.generateSystemInsights()));
    }

    @PostMapping("/questions/check-duplicate")
    @Operation(summary = "Kiểm tra trùng lặp ngữ nghĩa câu hỏi bằng Hybrid RAG")
    public ResponseEntity<ApiResponse<List<AdminQuestionDuplicateResponse>>> checkDuplicateQuestions(
            @RequestBody Map<String, String> body) {
        String question = body != null ? body.get("question") : "";
        return ResponseEntity.ok(ApiResponse.ok(adminAiService.checkDuplicateQuestions(question)));
    }

    @PostMapping("/questions/generate-draft")
    @Operation(summary = "Sinh nháp câu hỏi phỏng vấn và barem đáp án bằng AI")
    public ResponseEntity<ApiResponse<AdminAiQuestionDraftResponse>> generateQuestionDraft(
            @RequestBody Map<String, String> body) {
        String position = body != null ? body.get("position") : "BACKEND_DEVELOPER";
        String targetLevel = body != null ? body.get("targetLevel") : null;
        String difficultyLevel = body != null ? body.get("difficultyLevel") : null;
        // Tương thích ngược nếu client cũ gửi trường "level"
        if (body != null && body.get("level") != null && !body.get("level").isBlank()) {
            String legacyLvl = body.get("level");
            if (targetLevel == null || targetLevel.isBlank()) {
                com.devready.common.enums.TargetLevel resolvedT =
                        com.devready.common.enums.TargetLevel.resolveLegacy(legacyLvl);
                if (resolvedT != null) {
                    targetLevel = resolvedT.name();
                }
            }
            if (difficultyLevel == null || difficultyLevel.isBlank()) {
                com.devready.common.enums.DifficultyLevel resolvedD =
                        com.devready.common.enums.DifficultyLevel.resolveLegacy(legacyLvl);
                if (resolvedD != null) {
                    difficultyLevel = resolvedD.name();
                }
            }
        }
        String questionType = body != null ? body.get("questionType") : "TECHNICAL";
        String topicHint = body != null ? body.get("topicHint") : "";
        return ResponseEntity.ok(ApiResponse.ok(
                adminAiService.generateQuestionDraft(position, targetLevel, difficultyLevel, questionType, topicHint)
        ));
    }
}
