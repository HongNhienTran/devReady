package com.devready.learning.streak.dto.request;

import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LearningProgressUpdateRequest {

    @Min(0)
    private Integer streak;

    @Min(0)
    private Integer totalFlashcards;

    @Min(0)
    private Integer totalQuizzes;

    @Min(0)
    private Integer totalInterviews;
}
