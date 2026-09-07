package com.devready.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFlashcardRequest {

    private UUID setId;
    private String setTitle;
    private String technology; // topic
    private String level;
    private String targetPosition;

    @NotBlank(message = "Câu hỏi (mặt trước) không được để trống")
    private String frontQuestion;

    @NotBlank(message = "Đáp án (mặt sau) không được để trống")
    private String backAnswer;

    private String codeExample;
    private Integer sortOrder;
}
