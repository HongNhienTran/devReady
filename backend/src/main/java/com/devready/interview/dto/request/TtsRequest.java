package com.devready.interview.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu tổng hợp giọng đọc AI cho câu hỏi phỏng vấn")
public class TtsRequest {

    @NotBlank(message = "Nội dung cần đọc không được để trống")
    @Schema(description = "Văn bản câu hỏi cần chuyển thành âm thanh", example = "Bạn hãy trình bày vòng đời của một Bean trong Spring Framework?")
    private String text;

    @Schema(description = "Tên giọng đọc Microsoft Neural (mặc định vi-VN-HoaiMyNeural hoặc vi-VN-NamMinhNeural)", example = "vi-VN-HoaiMyNeural")
    private String voice;

    @Schema(description = "Tốc độ đọc (ví dụ +0%, -5%, +10%)", example = "+0%")
    private String rate;

    @Schema(description = "Cao độ giọng (ví dụ +0Hz, +2Hz)", example = "+0Hz")
    private String pitch;
}
