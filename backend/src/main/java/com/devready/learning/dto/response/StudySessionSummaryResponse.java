package com.devready.learning.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "Tóm tắt kết quả phiên học")
public class StudySessionSummaryResponse {

    private UUID attemptId;
    private int totalStudied;
    private int masteredCount;
    private int difficultCount;
    private long streakCount;
    private boolean isStreakUpdated;
}
