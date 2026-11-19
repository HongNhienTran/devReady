package com.devready.ai.interview.dto;

import com.devready.ai.service.AiTool;
import com.devready.common.enums.InterviewModule;
import lombok.*;

import java.util.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionGenerationContext {
    private String position;
    private String level;
    private Integer durationMinutes;
    private Set<InterviewModule> enabledModules;
    private Map<InterviewModule, Integer> neededCountPerModule;
    private Map<InterviewModule, List<String>> targetCompetenciesPerModule;
    private List<String> techStacks;
    private List<String> detectedProjects;
    private List<String> existingQuestionContentsToAvoid;
    private List<AiTool> tools;
}
