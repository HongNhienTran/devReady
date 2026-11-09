package com.devready.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuizQuestionRequest {

    private String technology;

    private String level;

    @NotBlank(message = "Nội dung câu hỏi không được để trống")
    private String questionText;

    private String answerSummary;
    private String answerDetail;
    private String codeSnippet;
    private String targetPositions;
    private List<String> tags;
    private List<String> options;
    private Integer correctOptionIndex;
    private String explanation;
}
