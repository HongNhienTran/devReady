package com.devready.learning.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "flashcard_attempt_items")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlashcardAttemptItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    @Column(name = "attempt_id", nullable = false)
    private Long attemptId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false, insertable = false, updatable = false)
    private FlashcardAttempt attempt;

    @Column(name = "flashcard_id", nullable = false)
    private UUID flashcardId;

    @Column(name = "is_difficult", nullable = false)
    @Builder.Default
    private Boolean isDifficult = Boolean.TRUE;
}
