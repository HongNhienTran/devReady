package com.devready.resume.dto.response;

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
public class CvProjectDto {
    private String name;
    private String role;
    private String duration;
    @Builder.Default
    private List<String> technologies = new ArrayList<>();
    @Builder.Default
    private List<String> bulletPoints = new ArrayList<>();
}
