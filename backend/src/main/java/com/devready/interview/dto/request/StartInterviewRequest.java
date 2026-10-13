package com.devready.interview.dto.request;

import com.devready.interview.enums.InterviewMode;
import com.devready.interview.enums.InterviewType;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu khởi tạo phiên phỏng vấn giả lập với AI Devie")
public class StartInterviewRequest {

    @Schema(description = "ID bản CV đã phân tích từ trước (tùy chọn để AI cá nhân hóa câu hỏi)", example = "3fa85f64-5717-4562-b3fc-2c963f66afa6")
    private UUID cvId;

    @NotBlank(message = "Vị trí ứng tuyển không được để trống")
    @Schema(description = "Vị trí ứng tuyển", example = "Backend Developer")
    private String position;

    @NotBlank(message = "Cấp bậc ứng tuyển không được để trống")
    @Schema(description = "Cấp bậc", example = "Junior")
    private String level;

    @NotBlank(message = "Bản mô tả công việc (JD) hoặc chủ đề phỏng vấn không được để trống")
    @Schema(description = "Bản mô tả công việc (JD) hoặc chủ đề trọng tâm muốn phỏng vấn", example = "Spring Boot, REST API & PostgreSQL")
    private String topic;

    @Schema(description = "Chế độ phỏng vấn (VIDEO_CALL hoặc TEXT_CHAT)", example = "VIDEO_CALL")
    @Builder.Default
    private InterviewMode mode = InterviewMode.VIDEO_CALL;

    @Schema(description = "Loại phỏng vấn (TECHNICAL, BEHAVIORAL, FULL)", example = "FULL")
    @Builder.Default
    private InterviewType type = InterviewType.FULL;

    @Schema(description = "Tổng thời lượng phỏng vấn dự kiến (phút, ví dụ: 15, 20, 30, 45, 60)", example = "30")
    @Builder.Default
    private Integer durationMinutes = 30;

    @Schema(description = "Có bao gồm phần thi viết code thực hành (Live Coding) hay không (mặc định false)", example = "false")
    @Builder.Default
    private Boolean includeCoding = false;

    @Schema(description = "Cấu hình bật/tắt các module phỏng vấn (hỗ trợ cả JSON Array ['FUNDAMENTALS', ...] và JSON Object {'CODING': true})")
    private Map<String, Boolean> modules;

    @JsonSetter("modules")
    public void setModulesFromJson(JsonNode node) {
        if (node == null || node.isNull()) {
            this.modules = null;
            return;
        }
        this.modules = new LinkedHashMap<>();
        if (node.isArray()) {
            for (JsonNode item : node) {
                if (item != null && item.isTextual()) {
                    this.modules.put(item.asText(), true);
                }
            }
        } else if (node.isObject()) {
            node.fields().forEachRemaining(entry -> {
                this.modules.put(entry.getKey(), entry.getValue() != null && entry.getValue().asBoolean(true));
            });
        }
    }
}
