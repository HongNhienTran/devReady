package com.devready.interview.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Thông tin chi tiết câu trả lời và kết quả đánh giá của AI")
public class InterviewAnswerResponse {

    @Schema(description = "ID câu trả lời")
    private UUID id;

    @Schema(description = "ID câu hỏi tương ứng")
    private UUID questionId;

    @Schema(description = "Nội dung câu trả lời của ứng viên")
    private String transcriptText;

    @Schema(description = "Thời lượng trả lời (giây)")
    private Integer durationSeconds;

    @Schema(description = "Điểm đánh giá câu trả lời (0 - 100)")
    private Float score;

    @Schema(description = "Nhận xét chi tiết từ AI Devie")
    private String feedback;

    @Schema(description = "Mẫu câu trả lời gợi ý tối ưu nhất")
    private String suggestedAnswer;

    @Schema(description = "Thời điểm trả lời")
    private Instant answeredAt;

    @Schema(description = "Ứng viên đã bỏ qua câu hỏi này (không trả lời, 0 điểm)")
    @Builder.Default
    private Boolean skipped = false;

    @Schema(description = "Lời đệm chuyển tiếp ngữ cảnh tự nhiên của AI Devie (Conversational Bridge)")
    private String transitionText;

    @Schema(description = "Đường dẫn stream âm thanh MP3 lời đệm của AI Devie")
    private String transitionAudioUrl;

    @Schema(description = "Thông tin chi tiết câu hỏi tiếp theo trong phiên phỏng vấn")
    private InterviewQuestionResponse nextQuestion;

    @Schema(description = "Đường dẫn stream âm thanh MP3 câu hỏi tiếp theo")
    private String nextQuestionAudioUrl;
}
