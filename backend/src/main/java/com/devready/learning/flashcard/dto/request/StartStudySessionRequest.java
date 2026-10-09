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
@Schema(description = "Yêu cầu bắt đầu phiên học flashcard")
public class StartStudySessionRequest {

    @NotNull(message = "flashcardSetId không được để trống")
    @Schema(description = "ID bộ flashcard cần học", example = "123")
    private Long flashcardSetId;
}
