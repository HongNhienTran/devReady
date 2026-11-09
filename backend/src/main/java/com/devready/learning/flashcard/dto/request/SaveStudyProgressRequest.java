package com.devready.learning.flashcard.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu lưu vị trí hiện tại trong phiên học")
public class SaveStudyProgressRequest {

    @NotNull
    private Long attemptId;

    @NotNull
    private Long flashcardId;
}