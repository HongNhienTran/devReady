package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFlashcardResponse {

    private UUID id;
    private UUID setId;
    private String setTitle;
    private String technology; // topic
    private String level;
    private String targetPosition;
    private String frontQuestion; // term
    private String backAnswer;    // definition
    private String codeExample;
    private Integer sortOrder;
    private Instant createdAt;
}
