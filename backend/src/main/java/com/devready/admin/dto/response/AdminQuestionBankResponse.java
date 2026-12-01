package com.devready.admin.dto.response;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.TargetLevel;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankResponse {
    private UUID id;
    private String externalId;
    private String question;
    private String answerDetail;
    private String codeExamples;
    private String category;
    private String tags;
    private String targetPositions;
    private TargetLevel targetLevel;
    private DifficultyLevel difficultyLevel;
    private String questionType;
    private String moduleHint;
    private String source;
    private Instant createdAt;
    private Instant updatedAt;
}

