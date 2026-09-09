package com.devready.learning.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "flashcard_sets")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlashcardSet {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "topic")
    private String topic;//technology

    @Column(name = "target_position")
    private String targetPosition;

    @Column(name = "total")
    @Builder.Default
    private Integer total = 0;

    @OneToMany(mappedBy = "flashcardSet", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<Flashcard> flashcards = new ArrayList<>();
}
