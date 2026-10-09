package com.devready.learning.flashcard.entity;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Entity
@Table(name = "flashcards")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Flashcard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    @Column(name = "set_id", nullable = false)
    private Long setId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "set_id", nullable = false, insertable = false, updatable = false)
    private FlashcardSet flashcardSet;

    @Column(name = "term", nullable = false, columnDefinition = "TEXT")
    private String term;

    @Column(name = "definition", nullable = false, columnDefinition = "TEXT")
    private String definition;


    @Column(name = "sort_order")
    @Builder.Default
    private Integer sortOrder = 0;
}
