package com.devready.interview.service.impl;

import com.devready.interview.dto.response.InterviewStreamEvent;
import com.devready.interview.enums.InterviewStage;
import com.devready.interview.service.InterviewStreamingService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class InterviewStreamingServiceImpl implements InterviewStreamingService {

    private static final Long SSE_TIMEOUT_MS = 30 * 60 * 1000L; // 30 phút
    private final Map<UUID, SseEmitter> emitters = new ConcurrentHashMap<>();

    @Override
    public SseEmitter createStream(UUID candidateId, UUID sessionId) {
        log.info(">>> [SSE] Khởi tạo kết nối SSE cho session: {} (Candidate: {})", sessionId, candidateId);

        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);
        emitters.put(sessionId, emitter);

        emitter.onCompletion(() -> {
            log.info(">>> [SSE] Kết nối hoàn tất cho session: {}", sessionId);
            emitters.remove(sessionId);
        });

        emitter.onTimeout(() -> {
            log.warn(">>> [SSE] Kết nối hết hạn (Timeout) cho session: {}", sessionId);
            emitters.remove(sessionId);
        });

        emitter.onError(e -> {
            log.error(">>> [SSE] Lỗi kết nối cho session: {} - {}", sessionId, e.getMessage());
            emitters.remove(sessionId);
        });

        // Gửi sự kiện chào đón khởi tạo kết nối
        sendEvent(sessionId, "CONNECTED", Map.of(
                "sessionId", sessionId.toString(),
                "message", "Kết nối phòng phỏng vấn AI Devie thành công"
        ));

        return emitter;
    }

    @Override
    public void sendEvent(UUID sessionId, String eventType, Object data) {
        SseEmitter emitter = emitters.get(sessionId);
        if (emitter == null) {
            log.trace(">>> [SSE] Không tìm thấy active emitter cho session: {}", sessionId);
            return;
        }

        try {
            InterviewStreamEvent event = InterviewStreamEvent.of(eventType, data);
            emitter.send(SseEmitter.event()
                    .name(eventType)
                    .data(event));
        } catch (IOException | IllegalStateException e) {
            log.warn(">>> [SSE] Không thể gửi sự kiện {} cho session {}: {}", eventType, sessionId, e.getMessage());
            emitters.remove(sessionId);
        }
    }

    @Async
    @Override
    public void streamTypewriter(UUID sessionId, String eventType, String fullText) {
        if (fullText == null || fullText.isBlank()) return;

        // Nếu client chưa từng kết nối hoặc đã ngắt kết nối SSE, không giả lập typewriter để tiết kiệm tài nguyên
        if (!emitters.containsKey(sessionId)) {
            log.debug(">>> [SSE] Session {} không có active emitter, bỏ qua hiệu ứng typewriter.", sessionId);
            return;
        }

        String[] words = fullText.split(" ");
        StringBuilder buffer = new StringBuilder();

        for (int i = 0; i < words.length; i++) {
            // Kiểm tra giữa chừng: nếu client ngắt kết nối thì dừng ngay vòng lặp
            if (!emitters.containsKey(sessionId)) {
                log.debug(">>> [SSE] Client đã ngắt kết nối trong lúc stream typewriter cho session: {}, dừng tiến trình.", sessionId);
                break;
            }

            buffer.append(words[i]);
            if (i < words.length - 1) buffer.append(" ");

            sendEvent(sessionId, eventType + "_CHUNK", Map.of(
                    "chunk", words[i] + (i < words.length - 1 ? " " : ""),
                    "accumulated", buffer.toString(),
                    "progress", Math.round(((float) (i + 1) / words.length) * 100.0f)
            ));

            try {
                Thread.sleep(35); // Giả lập tốc độ gõ chữ 35ms/từ mượt mà
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }

        if (emitters.containsKey(sessionId)) {
            sendEvent(sessionId, eventType + "_END", Map.of(
                    "fullText", fullText
            ));
        }
    }

    @Override
    public void broadcastStageChange(UUID sessionId, InterviewStage stage, String stageTitle, int progressPercentage) {
        sendEvent(sessionId, "STAGE_CHANGED", Map.of(
                "stage", stage.name(),
                "stageTitle", stageTitle != null ? stageTitle : stage.name(),
                "progressPercentage", progressPercentage
        ));
    }

    @Override
    public void broadcastTransition(UUID sessionId, String transitionText, String transitionAudioUrl, UUID questionId) {
        sendEvent(sessionId, "TRANSITION_START", Map.of(
                "transitionText", transitionText != null ? transitionText : "",
                "transitionAudioUrl", transitionAudioUrl != null ? transitionAudioUrl : "",
                "questionId", questionId != null ? questionId.toString() : ""
        ));
    }

    @Override
    public void completeStream(UUID sessionId) {
        SseEmitter emitter = emitters.remove(sessionId);
        if (emitter != null) {
            try {
                sendEvent(sessionId, "SESSION_FINISHED", Map.of(
                        "sessionId", sessionId.toString(),
                        "message", "Phiên phỏng vấn đã hoàn tất"
                ));
                emitter.complete();
            } catch (Exception e) {
                log.debug(">>> [SSE] Lỗi khi hoàn tất emitter: {}", e.getMessage());
            }
        }
    }
}
