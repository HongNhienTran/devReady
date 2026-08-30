package com.devready.learning.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "flashcard_progresses", uniqueConstraints = {
        @UniqueConstraint(name = "uq_candidate_flashcard", columnNames = {"candidate_id", "flashcard_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FlashcardProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "candidate_id", nullable = false)
    private UUID candidateId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flashcard_id", nullable = false)
    private Flashcard flashcard;

    @Column(name = "is_known", nullable = false)
    @Builder.Default
    private Boolean isKnown = false;

    @Column(name = "last_reviewed_at")
    private Instant lastReviewedAt;
}
