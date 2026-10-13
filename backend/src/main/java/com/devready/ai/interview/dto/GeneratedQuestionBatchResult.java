package com.devready.ai.interview.dto;

import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeneratedQuestionBatchResult {
    @Builder.Default
    private List<GeneratedQuestionDto> questions = new ArrayList<>();

    @Builder.Default
    private List<String> unfulfilledCompetencies = new ArrayList<>();

    private String notes;
}
