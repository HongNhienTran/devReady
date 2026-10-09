package com.devready.learning.flashcard.controller;

import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import com.devready.learning.flashcard.dto.request.FinishStudySessionRequest;
import com.devready.learning.flashcard.dto.request.ReviewChallengeItemRequest;
import com.devready.learning.flashcard.dto.request.StartStudySessionRequest;
import com.devready.learning.flashcard.dto.request.SubmitFlashcardRatingRequest;
import com.devready.learning.flashcard.dto.request.SaveStudyProgressRequest;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;
import com.devready.learning.flashcard.dto.response.FlashcardChallengeResponse;
import com.devready.learning.flashcard.dto.response.FlashcardItemResponse;
import com.devready.learning.flashcard.dto.response.FlashcardSetResponse;
import com.devready.learning.flashcard.dto.response.StudySessionProgressResponse;
import com.devready.learning.flashcard.dto.response.StudySessionSummaryResponse;
import com.devready.learning.flashcard.service.FlashcardService;
import com.devready.learning.flashcard.service.FlashcardChallengeService;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/flashcards")
@RequiredArgsConstructor
@Tag(name = "Flashcard Study", description = "API học từ, luyện tập Flashcard và theo dõi tiến độ cho ứng viên")
public class FlashcardController {

    private final FlashcardService flashcardService;
    private final FlashcardChallengeService flashcardChallengeService;

    @PostMapping("/challenges/today")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy hoặc tạo thử thách flashcard hôm nay")
    public ResponseEntity<ApiResponse<FlashcardChallengeResponse>> getOrCreateTodayChallenge() {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(flashcardChallengeService.getOrCreateTodayChallenge(candidateId)));
    }

    @PostMapping("/challenges/{challengeId}/start")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Bắt đầu thử thách flashcard")
    public ResponseEntity<ApiResponse<FlashcardChallengeResponse>> startChallenge(@PathVariable Long challengeId) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(flashcardChallengeService.startChallenge(candidateId, challengeId)));
    }

    @PatchMapping("/attempt-items/{itemId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Đánh giá một flashcard trong thử thách")
    public ResponseEntity<ApiResponse<FlashcardChallengeResponse>> reviewChallengeItem(
            @PathVariable Long itemId, @Valid @RequestBody ReviewChallengeItemRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(flashcardChallengeService.reviewItem(candidateId, itemId, request)));
    }

    @PostMapping("/challenges/{challengeId}/complete")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Hoàn thành thử thách flashcard")
    public ResponseEntity<ApiResponse<FlashcardChallengeResponse>> completeChallenge(@PathVariable Long challengeId) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(flashcardChallengeService.completeChallenge(candidateId, challengeId)));
    }

    @GetMapping("/sets")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách bộ flashcard theo công nghệ, level và vị trí")
    public ResponseEntity<ApiResponse<Page<FlashcardSetResponse>>> getFlashcardSets(
            @RequestParam(required = false) List<String> technology,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) List<String> position,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());
        Page<FlashcardSetResponse> response = flashcardService.getFlashcardSets(candidateId, technology, level, position, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/filter-options")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách technology và target position để render filter trên frontend")
    public ResponseEntity<ApiResponse<FlashcardFilterOptionsResponse>> getFilterOptions() {
        FlashcardFilterOptionsResponse response = flashcardService.getFilterOptions();
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/sets/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy chi tiết một bộ flashcard kèm danh sách thẻ")
    public ResponseEntity<ApiResponse<FlashcardSetResponse>> getFlashcardSetDetail(@PathVariable Long id) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        FlashcardSetResponse response = flashcardService.getFlashcardSetDetail(candidateId, id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/study/start")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Bắt đầu một phiên học mới cho candidate hiện tại")
    public ResponseEntity<ApiResponse<FlashcardSetResponse>> startStudySession(@Valid @RequestBody StartStudySessionRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        FlashcardSetResponse response = flashcardService.startStudySession(candidateId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Bắt đầu phiên học thành công"));
    }

    @PostMapping("/study/rate-card")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Đánh giá một thẻ trong phiên học")
    public ResponseEntity<ApiResponse<FlashcardSetResponse>> rateCard(@Valid @RequestBody SubmitFlashcardRatingRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        FlashcardSetResponse response = flashcardService.rateCard(candidateId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đánh giá thẻ thành công"));
    }

    @PostMapping("/study/progress")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lưu thẻ cuối cùng đang học khi rời phiên")
    public ResponseEntity<ApiResponse<Void>> saveStudyProgress(@Valid @RequestBody SaveStudyProgressRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        flashcardService.saveStudyProgress(candidateId, request);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã lưu tiến độ học"));
    }

    @PostMapping("/study/finish")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Kết thúc phiên học")
    public ResponseEntity<ApiResponse<StudySessionSummaryResponse>> finishStudySession(@Valid @RequestBody FinishStudySessionRequest request) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        StudySessionSummaryResponse response = flashcardService.finishStudySession(candidateId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Kết thúc phiên học thành công"));
    }

    @GetMapping("/sets/{id}/progress")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy tiến độ học cho một bộ flashcard của candidate hiện tại")
    public ResponseEntity<ApiResponse<StudySessionProgressResponse>> getStudyProgress(@PathVariable Long id) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        StudySessionProgressResponse response = flashcardService.getStudyProgress(candidateId, id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/attempts/{attemptId}/cards")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy danh sách thẻ trong một phiên học")
    public ResponseEntity<ApiResponse<List<FlashcardItemResponse>>> getCardsForAttempt(@PathVariable Long attemptId) {
        UUID candidateId = SecurityUtils.getCurrentUserId();
        List<FlashcardItemResponse> response = flashcardService.getCardsForAttempt(candidateId, attemptId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
