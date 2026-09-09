package com.devready.learning.streak.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "learning_progress")
public class LearningProgress {

    @Id
    @Column(name = "candidate_id", nullable = false, updatable = false)
    private UUID candidateId;

    @Column(name = "streak", nullable = false)
    @Builder.Default
    private Integer streak = 0;

    @Column(name = "total_flashcards", nullable = false)
    @Builder.Default
    private Integer totalFlashcards = 0;

    @Column(name = "total_quizzes", nullable = false)
    @Builder.Default
    private Integer totalQuizzes = 0;

    @Column(name = "total_interviews", nullable = false)
    @Builder.Default
    private Integer totalInterviews = 0;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        initializeCounters();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void onUpdate() {
        initializeCounters();
        updatedAt = LocalDateTime.now();
    }

    private void initializeCounters() {
        if (streak == null) streak = 0;
        if (totalFlashcards == null) totalFlashcards = 0;
        if (totalQuizzes == null) totalQuizzes = 0;
        if (totalInterviews == null) totalInterviews = 0;
    }
}
