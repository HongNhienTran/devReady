package com.devready.resume.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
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
@JsonIgnoreProperties(ignoreUnknown = true)
public class CvStructuredContentDto {
    // 1. Personal & Contact Info
    private String fullName;
    private String email;
    private String phone;
    private String title;
    private String location;
    private String linkedin;
    private String github;

    // 2. Summary
    private String summary;

    // 3. Technical Skills
    @Builder.Default
    private List<String> skills = new ArrayList<>();

    // 3.1 Categorized Skills (Phân nhóm kỹ năng kỹ thuật)
    @Builder.Default
    private java.util.Map<String, List<String>> categorizedSkills = new java.util.LinkedHashMap<>();

    // 3.2 Soft Skills (Kỹ năng mềm)
    @Builder.Default
    private List<String> softSkills = new ArrayList<>();

    // 4. Projects
    @Builder.Default
    private List<CvProjectDto> projects = new ArrayList<>();

    // 5. Work Experience
    @Builder.Default
    private List<CvExperienceDto> experience = new ArrayList<>();

    // 6. Education
    @Builder.Default
    private List<CvEducationDto> education = new ArrayList<>();

    // 7. Certifications
    @Builder.Default
    private List<String> certifications = new ArrayList<>();

    // 8. Awards & Achievements (Optional - Học bổng, Giải thưởng cuộc thi)
    @Builder.Default
    private List<String> awards = new ArrayList<>();
}
