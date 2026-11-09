package com.devready.learning.flashcard.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu đánh giá flashcard trong phiên học")
public class SubmitFlashcardRatingRequest {

    @NotNull(message = "attemptId không được để trống")
    @Schema(description = "ID phiên học", example = "123")
    private Long attemptId;

    @NotNull(message = "flashcardId không được để trống")
    @Schema(description = "ID thẻ cần đánh giá", example = "123")
    private Long flashcardId;

    @NotNull(message = "isDifficult không được để trống")
    @Schema(description = "true = cần ôn lại, false = đã thuộc", example = "false")
    private Boolean isDifficult;
}
