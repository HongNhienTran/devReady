package com.devready.interview.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu kết thúc phiên phỏng vấn và nộp chỉ số giám sát Proctoring")
public class FinishInterviewRequest {

    @Schema(description = "Điểm tập trung & hướng nhìn (0 - 100) tính từ MediaPipe", example = "92.5")
    @Builder.Default
    private Float focusScore = 100.0f;

    @Schema(description = "Điểm trang phục & phong thái (0 - 100) tính từ MobileNet", example = "95.0")
    @Builder.Default
    private Float attireScore = 100.0f;
}
