package com.devready.interview.service;

import com.devready.interview.enums.InterviewStage;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.UUID;

/**
 * Service quản lý kết nối Server-Sent Events (SSE) phát trực tiếp câu hỏi, nhận xét và chuyển pha FSM.
 */
public interface InterviewStreamingService {

    /**
     * Khởi tạo và đăng ký kết nối SSE cho một phiên phỏng vấn cụ thể.
     */
    SseEmitter createStream(UUID candidateId, UUID sessionId);

    /**
     * Gửi một sự kiện SSE đơn lẻ tới client đang lắng nghe phiên phỏng vấn.
     */
    void sendEvent(UUID sessionId, String eventType, Object data);

    /**
     * Phát luồng văn bản dạng máy chữ (Typewriter effect) chia nhỏ từng từ/ký tự đến frontend với độ trễ tối ưu.
     */
    void streamTypewriter(UUID sessionId, String eventType, String fullText);

    /**
     * Thông báo thay đổi giai đoạn phỏng vấn trong FSM cho giao diện frontend realtime.
     */
    void broadcastStageChange(UUID sessionId, InterviewStage stage, String stageTitle, int progressPercentage);

    /**
     * Phát sự kiện lời đệm chuyển tiếp ngay lập tức để AI bắt đầu phát âm thanh phản hồi (<800ms)
     */
    void broadcastTransition(UUID sessionId, String transitionText, String transitionAudioUrl, UUID questionId);

    /**
     * Đóng luồng SSE khi phiên phỏng vấn kết thúc hoặc bị hủy.
     */
    void completeStream(UUID sessionId);
}
