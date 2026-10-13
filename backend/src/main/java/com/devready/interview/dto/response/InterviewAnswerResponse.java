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

    @Schema(description = "Đường dẫn file ghi âm (nếu có)")
    private String audioUrl;

    @Schema(description = "Thời lượng trả lời (giây)")
    private Integer durationSeconds;

    @Schema(description = "Điểm đánh giá câu trả lời (0 - 100)")
    private Float score;

    @Schema(description = "Nhận xét chi tiết từ AI Devie")
    private String feedback;

    @Schema(description = "Mẫu câu trả lời gợi ý tối ưu nhất")
    private String suggestedAnswer;

    @Schema(description = "Phiên bản nâng cấp chuyên nghiệp từ chính ý trả lời của ứng viên (AI Answer Polish)")
    private String polishedAnswer;

    @Schema(description = "Điểm then chốt đã được nâng cấp so với câu trả lời gốc")
    private String keyImprovements;

    @Schema(description = "Thời điểm trả lời")
    private Instant answeredAt;
}
