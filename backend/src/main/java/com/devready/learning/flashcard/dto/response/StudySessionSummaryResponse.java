package com.devready.learning.flashcard.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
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
@Schema(description = "Tóm tắt kết quả phiên học")
public class StudySessionSummaryResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long attemptId;
    private int totalStudied;
    private int masteredCount;
    private int difficultCount;
    private long streakCount;
    private boolean isStreakUpdated;
}
