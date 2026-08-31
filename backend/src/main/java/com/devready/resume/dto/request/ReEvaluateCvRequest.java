package com.devready.resume.dto.request;

import com.devready.resume.dto.response.CvStructuredContentDto;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReEvaluateCvRequest {

    @NotBlank(message = "Vị trí ứng tuyển mục tiêu không được để trống")
    private String position;

    private String level;

    @Builder.Default
    private List<String> techStack = new ArrayList<>();

    private String jobDescription;

    private CvStructuredContentDto structuredContent;
}
