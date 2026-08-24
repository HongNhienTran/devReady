package com.devready.resume.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluateCvRequest {

    @NotBlank(message = "Vui lòng chọn vị trí mục tiêu (ví dụ: Frontend Developer, Backend Developer)")
    private String targetPosition;

    @NotBlank(message = "Vui lòng chọn cấp bậc (ví dụ: Intern, Fresher, Junior, Middle)")
    private String targetLevel;

    private String targetTechStack;

    private String jobDescriptionText; // Tùy chọn: Dán nội dung JD trực tiếp
}
