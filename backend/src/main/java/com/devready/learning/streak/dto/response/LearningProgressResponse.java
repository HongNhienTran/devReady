package com.devready.learning.streak.dto.response;

import com.devready.learning.streak.entity.LearningProgress;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class LearningProgressResponse {

    private UUID candidateId;
    private Integer streak;
    private Integer totalFlashcards;
    private Integer totalQuizzes;
    private Integer totalInterviews;
    private LocalDateTime updatedAt;

    public static LearningProgressResponse fromEntity(LearningProgress progress) {
        return LearningProgressResponse.builder()
                .candidateId(progress.getCandidateId())
                .streak(progress.getStreak())
                .totalFlashcards(progress.getTotalFlashcards())
                .totalQuizzes(progress.getTotalQuizzes())
                .totalInterviews(progress.getTotalInterviews())
                .updatedAt(progress.getUpdatedAt())
                .build();
    }
}
