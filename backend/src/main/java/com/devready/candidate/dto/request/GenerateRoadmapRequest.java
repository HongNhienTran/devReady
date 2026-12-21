package com.devready.candidate.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GenerateRoadmapRequest {

    @NotBlank(message = "Vị trí ứng tuyển mục tiêu không được để trống")
    private String targetPosition;

    @NotBlank(message = "Cấp bậc mong muốn không được để trống")
    private String targetLevel;

    @NotBlank(message = "Bản mô tả công việc (JD) không được để trống")
    private String jobDescription;

    @NotNull(message = "Vui lòng chọn CV để phân tích lộ trình")
    private UUID cvId;
}
