package com.devready.interview.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Sự kiện luồng Server-Sent Events (SSE) trong quá trình phỏng vấn")
public class InterviewStreamEvent {

    @Schema(description = "Loại sự kiện (CONNECT, QUESTION_CHUNK, QUESTION_END, EVALUATION_DONE, STAGE_CHANGED, SESSION_FINISHED, ERROR)")
    private String type;

    @Schema(description = "Dữ liệu payload của sự kiện")
    private Object data;

    @Schema(description = "Thời điểm phát sinh sự kiện")
    @Builder.Default
    private Instant timestamp = Instant.now();

    public static InterviewStreamEvent of(String type, Object data) {
        return InterviewStreamEvent.builder()
                .type(type)
                .data(data)
                .timestamp(Instant.now())
                .build();
    }
}
