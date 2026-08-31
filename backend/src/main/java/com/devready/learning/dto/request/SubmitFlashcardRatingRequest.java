package com.devready.learning.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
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
@Schema(description = "Yêu cầu đánh giá flashcard trong phiên học")
public class SubmitFlashcardRatingRequest {

    @NotNull(message = "attemptId không được để trống")
    @Schema(description = "ID phiên học", example = "123e4567-e89b-12d3-a456-426614174000")
    private UUID attemptId;

    @NotNull(message = "flashcardId không được để trống")
    @Schema(description = "ID thẻ cần đánh giá", example = "123e4567-e89b-12d3-a456-426614174001")
    private UUID flashcardId;

    @NotNull(message = "isDifficult không được để trống")
    @Schema(description = "true = cần ôn lại, false = đã thuộc", example = "false")
    private Boolean isDifficult;
}
