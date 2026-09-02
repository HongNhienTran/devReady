package com.devready.learning.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu lưu vị trí hiện tại trong phiên học")
public class SaveStudyProgressRequest {

    @NotNull
    private Long attemptId;

    @NotNull
    private UUID flashcardId;
}