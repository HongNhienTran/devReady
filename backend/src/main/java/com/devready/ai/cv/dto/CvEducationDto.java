package com.devready.ai.cv.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvEducationDto {
    private String school;
    private String degree;
    private String fieldOfStudy;
    private String duration;
    private String gpa;
}
