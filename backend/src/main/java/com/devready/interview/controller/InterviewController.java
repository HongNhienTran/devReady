package com.devready.interview.controller;

import com.devready.common.response.ApiResponse;
import com.devready.common.security.SecurityUtils;
import com.devready.interview.dto.request.FinishInterviewRequest;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.request.TtsRequest;
import com.devready.interview.dto.response.InterviewAnswerResponse;
import com.devready.interview.dto.response.InterviewProgressionResponse;
import com.devready.interview.dto.response.InterviewQuestionHintResponse;
import com.devready.interview.dto.response.InterviewReportResponse;
import com.devready.interview.dto.response.InterviewRoadmapResponse;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.dto.response.InterviewStarRewriteResponse;
import com.devready.interview.dto.response.QuickDrillConfigResponse;
import com.devready.interview.dto.response.SampleJdResponse;
import com.devready.interview.service.InterviewService;
import com.devready.interview.service.InterviewStreamingService;
import com.devready.interview.service.SampleJdService;
import com.devready.interview.service.TextToSpeechService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/interviews")
@RequiredArgsConstructor
@Tag(name = "AI Mock Interviewer Devie", description = "Các API điều khiển phòng phỏng vấn giả lập AI, Server-Sent Events (SSE) và Báo cáo đánh giá chuẩn STAR")
public class InterviewController {

    private final InterviewService interviewService;
    private final InterviewStreamingService streamingService;
    private final TextToSpeechService textToSpeechService;
    private final SampleJdService sampleJdService;

    @GetMapping("/sample-jds")
    @Operation(summary = "Lấy danh sách các bản mô tả công việc mẫu (JD mẫu) đang hoạt động cho ứng viên luyện tập")
    public ResponseEntity<ApiResponse<List<SampleJdResponse>>> getSampleJds(
            @RequestParam(value = "position", required = false) String position,
            @RequestParam(value = "level", required = false) String level
    ) {
        List<SampleJdResponse> response = sampleJdService.getActiveSampleJds(position, level);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping(value = "/tts", produces = "audio/mpeg")
    @Operation(summary = "Tổng hợp giọng đọc AI chất lượng cao (Microsoft Neural), stream trực tiếp qua RAM không lưu đĩa")
    public ResponseEntity<byte[]> streamTextToSpeech(@Valid @RequestBody TtsRequest request) {
        byte[] audioData = textToSpeechService.synthesizeSpeech(
                request.getText(),
                request.getVoice(),
                request.getRate(),
                request.getPitch()
        );
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "audio/mpeg")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=3600")
                .body(audioData);
    }

    @GetMapping(value = "/tts", produces = "audio/mpeg")
    @Operation(summary = "Tổng hợp giọng đọc AI qua GET query parameter cho thẻ audio HTML5")
    public ResponseEntity<byte[]> streamTextToSpeechGet(
            @RequestParam("text") String text,
            @RequestParam(value = "voice", required = false) String voice,
            @RequestParam(value = "rate", required = false) String rate,
            @RequestParam(value = "pitch", required = false) String pitch
    ) {
        byte[] audioData = textToSpeechService.synthesizeSpeech(text, voice, rate, pitch);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "audio/mpeg")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=3600")
                .body(audioData);
    }

    @PostMapping("/start")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Khởi tạo phiên phỏng vấn mới, cá nhân hóa câu hỏi bám sát CV & vị trí mục tiêu")
    public ResponseEntity<ApiResponse<InterviewSessionResponse>> startInterview(
            @Valid @RequestBody StartInterviewRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewSessionResponse response = interviewService.startInterview(currentUserId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Khởi tạo phiên phỏng vấn thành công"));
    }

    @PostMapping("/{id}/replay")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Phỏng vấn lại phiên cũ với đúng bộ câu hỏi, kết quả lưu thành phiên mới")
    public ResponseEntity<ApiResponse<InterviewSessionResponse>> replayInterviewSession(
            @PathVariable("id") UUID sessionId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewSessionResponse response = interviewService.replayInterviewSession(currentUserId, sessionId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Khởi tạo phiên phỏng vấn lại thành công"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy thông tin chi tiết phiên phỏng vấn, trạng thái FSM hiện tại và danh sách câu hỏi")
    public ResponseEntity<ApiResponse<InterviewSessionResponse>> getInterviewSession(
            @PathVariable("id") UUID sessionId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewSessionResponse response = interviewService.getInterviewSession(currentUserId, sessionId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping(value = "/{id}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Kết nối luồng Server-Sent Events (SSE) để nhận câu hỏi, hiệu ứng máy chữ Typewriter và trạng thái FSM realtime")
    public SseEmitter streamInterviewSession(@PathVariable("id") UUID sessionId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return streamingService.createStream(currentUserId, sessionId);
    }

    @PostMapping("/{id}/answer")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Nộp câu trả lời của ứng viên, kích hoạt AI chấm điểm và phát hiện hỏi xoáy (Dynamic Follow-up)")
    public ResponseEntity<ApiResponse<InterviewAnswerResponse>> submitAnswer(
            @PathVariable("id") UUID sessionId,
            @Valid @RequestBody SubmitAnswerRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewAnswerResponse response = interviewService.submitAnswer(currentUserId, sessionId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đã lưu câu trả lời và hoàn tất đánh giá"));
    }

    @PostMapping("/{id}/turns/finish")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Tiếp nhận kết thúc lượt nói (Turn-Taking) từ VAD hoặc nút bấm, kích hoạt phản xạ đàm thoại tức thì")
    public ResponseEntity<ApiResponse<InterviewAnswerResponse>> finishTurn(
            @PathVariable("id") UUID sessionId,
            @Valid @RequestBody SubmitAnswerRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewAnswerResponse response = interviewService.submitAnswer(currentUserId, sessionId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đã tiếp nhận lượt nói và kích hoạt phản hồi đàm thoại"));
    }

    @PostMapping("/{id}/finish")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Kết thúc phiên phỏng vấn, nộp chỉ số Proctoring (Focus/Attire) và tạo báo cáo chuẩn STAR")
    public ResponseEntity<ApiResponse<InterviewReportResponse>> finishInterview(
            @PathVariable("id") UUID sessionId,
            @RequestBody(required = false) FinishInterviewRequest request) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewReportResponse response = interviewService.finishInterview(currentUserId, sessionId, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Hoàn tất phiên phỏng vấn và xuất báo cáo STAR thành công"));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Hủy phiên phỏng vấn đang dở: không lưu điểm, không tạo báo cáo và đóng luồng SSE")
    public ResponseEntity<ApiResponse<Void>> cancelInterview(@PathVariable("id") UUID sessionId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        interviewService.cancelInterview(currentUserId, sessionId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã hủy phiên phỏng vấn"));
    }

    @GetMapping("/{id}/report")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy chi tiết báo cáo Scorecard, phân tích điểm STAR, biểu đồ radar và lộ trình khắc phục kỹ năng")
    public ResponseEntity<ApiResponse<InterviewReportResponse>> getInterviewReport(
            @PathVariable("id") UUID sessionId) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewReportResponse response = interviewService.getInterviewReport(currentUserId, sessionId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/history")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy toàn bộ lịch sử các phiên phỏng vấn giả lập của ứng viên hiện tại")
    public ResponseEntity<ApiResponse<List<InterviewSessionResponse>>> getCandidateInterviewHistory() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        List<InterviewSessionResponse> response = interviewService.getCandidateInterviewHistory(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/analytics/progression")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy dữ liệu phân tích sự phát triển qua các lần phỏng vấn lọc theo vị trí")
    public ResponseEntity<ApiResponse<InterviewProgressionResponse>> getProgressionAnalytics(
            @RequestParam(value = "position", required = false) String position
    ) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        InterviewProgressionResponse response = interviewService.getProgressionAnalytics(currentUserId, position);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/{id}/questions/{questionId}/hint")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "AI Coach gợi ý ý chính (không lộ đáp án) cho câu hỏi đang phỏng vấn")
    public ResponseEntity<ApiResponse<InterviewQuestionHintResponse>> generateQuestionHint(
            @PathVariable("id") UUID sessionId,
            @PathVariable("questionId") UUID questionId
    ) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(interviewService.generateQuestionHint(currentUserId, sessionId, questionId)));
    }

    @PostMapping("/{id}/questions/{questionId}/rewrite-star")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "AI viết lại câu trả lời của ứng viên theo chuẩn STAR để tham khảo nâng cấp")
    public ResponseEntity<ApiResponse<InterviewStarRewriteResponse>> rewriteAnswerWithStar(
            @PathVariable("id") UUID sessionId,
            @PathVariable("questionId") UUID questionId
    ) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(interviewService.rewriteAnswerWithStar(currentUserId, sessionId, questionId)));
    }

    @PostMapping("/{id}/roadmap")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "AI gợi ý lộ trình cải thiện cá nhân hóa dựa trên kết quả phiên phỏng vấn (stateless, không lưu DB)")
    public ResponseEntity<ApiResponse<InterviewRoadmapResponse>> generateInterviewRoadmap(
            @PathVariable("id") UUID sessionId
    ) {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(interviewService.generateInterviewRoadmap(currentUserId, sessionId)));
    }

    @GetMapping("/quick-drill/config")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Tổng hợp các điểm yếu, kỹ năng thiếu từ CV & phỏng vấn trước để tạo cấu hình luyện tập nhanh")
    public ResponseEntity<ApiResponse<QuickDrillConfigResponse>> getQuickDrillConfig() {
        UUID currentUserId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.ok(interviewService.getQuickDrillConfig(currentUserId)));
    }
}
