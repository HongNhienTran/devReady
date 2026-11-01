package com.devready.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminSampleJdRequest {

    @NotBlank(message = "Tiêu đề JD mẫu không được để trống")
    private String title;

    @NotBlank(message = "Vị trí ứng tuyển không được để trống")
    private String position;

    private String level;

    private List<String> coreSkills;

    private List<String> bonusSkills;

    @NotBlank(message = "Nội dung mô tả công việc (JD) không được để trống")
    private String content;

    private Boolean isActive;
}

