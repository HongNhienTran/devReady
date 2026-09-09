package com.devready.interview.dto;

import com.devready.interview.entity.InterviewQuestionBank;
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
public class InterviewBlueprintDto {

    private String candidatePosition;
    private String candidateLevel;
    
    @Builder.Default
    private List<String> detectedProjects = new ArrayList<>();

    @Builder.Default
    private List<String> matchedTechStacks = new ArrayList<>();

    @Builder.Default
    private List<String> missingSkills = new ArrayList<>();

    private String warmUpContext;

    @Builder.Default
    private List<InterviewQuestionBank> prioritizedQuestions = new ArrayList<>();
}
