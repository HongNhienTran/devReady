package com.devready.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankRequest {

    private String externalId;

    @NotBlank(message = "Nội dung câu hỏi không được để trống")
    private String question;

    private String answerDetail;

    private String codeExamples;

    @NotBlank(message = "Danh mục / chuyên môn không được để trống")
    private String category;

    private String tags;

    private String targetPositions;

    private String targetLevel;

    private String questionType;

    private String source;
}

