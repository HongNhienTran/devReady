package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuizQuestionResponse {

    private UUID id;
    private String externalId;
    private String technology; // category
    private String level;      // target_level
    private String questionText;
    private String answerSummary;
    private String answerDetail;
    private String codeExamples;
    private String codeSnippet;
    private String targetPositions;
    private List<String> tags;
    private Instant createdAt;
}
