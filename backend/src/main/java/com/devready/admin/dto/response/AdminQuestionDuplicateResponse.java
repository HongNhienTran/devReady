package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionDuplicateResponse {
    private String id;
    private String question;
    private String category;
    private String targetPositions;
    private int similarityPercent;
}
