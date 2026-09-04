package com.devready.learning.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Yêu cầu kết thúc phiên học")
public class FinishStudySessionRequest {

    @NotNull(message = "attemptId không được để trống")
    @Schema(description = "ID phiên học cần kết thúc", example = "123")
    private Long attemptId;

    @Schema(description = "Các thẻ đã được xem trong phiên; các thẻ chưa đánh giá sẽ được ghi nhận là đã thuộc")
    private List<UUID> viewedFlashcardIds;
}
