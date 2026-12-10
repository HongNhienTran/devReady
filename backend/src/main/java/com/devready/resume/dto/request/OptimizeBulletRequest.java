package com.devready.resume.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OptimizeBulletRequest {
    @NotBlank(message = "Nội dung cần tối ưu không được để trống")
    private String bulletText;
    private String targetPosition;
    private String jobDescription;
}
