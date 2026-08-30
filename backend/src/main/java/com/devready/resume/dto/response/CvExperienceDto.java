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
public class CvExperienceDto {
    private String company;
    private String position;
    private String duration;
    private String location;
    @Builder.Default
    private List<String> descriptions = new ArrayList<>();
}
