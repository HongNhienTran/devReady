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

    @Schema(description = "Đường dẫn file ghi âm câu trả lời (nếu có)")
    private String audioUrl;

    @Schema(description = "Thời lượng ứng viên trả lời (tính bằng giây)", example = "45")
    @Builder.Default
    private Integer durationSeconds = 0;
}
