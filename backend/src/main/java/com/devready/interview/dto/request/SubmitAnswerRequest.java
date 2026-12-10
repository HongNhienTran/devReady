package com.devready.interview.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu nộp câu trả lời cho một câu hỏi phỏng vấn")
public class SubmitAnswerRequest {

    @NotNull(message = "Question ID không được để trống")
    @Schema(description = "ID của câu hỏi đang được trả lời")
    private UUID questionId;

    @Schema(description = "Nội dung câu trả lời dạng văn bản (từ bàn phím hoặc Speech-to-Text)", example = "Tôi sử dụng Redis làm caching layer để giảm tải cho database...")
    private String answerText;

    @Schema(description = "Thời lượng ứng viên trả lời (tính bằng giây)", example = "45")
    @Builder.Default
    private Integer durationSeconds = 0;

    @Schema(description = "Phương thức nộp câu trả lời: VAD_SILENCE (tự động nhận diện im lặng 8-10s) hoặc MANUAL_CLICK (bấm nút thủ công)", example = "VAD_SILENCE")
    private String triggerType;

    @Schema(description = "Tên giọng đọc Microsoft Neural (ví dụ: vi-VN-HoaiMyNeural hoặc vi-VN-NamMinhNeural)", example = "vi-VN-HoaiMyNeural")
    private String voice;

    @Schema(description = "Ứng viên bỏ qua câu hỏi: lưu là không trả lời (0 điểm), không gọi AI chấm điểm và không sinh follow-up", example = "false")
    @Builder.Default
    private Boolean skipped = false;
}
