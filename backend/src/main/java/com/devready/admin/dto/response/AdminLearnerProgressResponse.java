package com.devready.admin.dto.response;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminLearnerProgressResponse {
    private UUID id;
    private String fullName;
    private String email;
    private String avatar;
    private String targetPosition;
    private int streak;
    private int totalFlashcardsLearned;
    private double flashcardMasteryPct;
    private int totalQuizzesTaken;
    private double averageQuizScore;
    private String lastActiveAt;
    private String statusLevel;
}
