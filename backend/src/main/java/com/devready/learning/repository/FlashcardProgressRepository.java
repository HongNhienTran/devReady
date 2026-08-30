package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardProgressRepository extends JpaRepository<FlashcardProgress, UUID> {

    @Query("SELECT p FROM FlashcardProgress p WHERE p.candidateId = :candidateId AND p.flashcard.id = :flashcardId")
    Optional<FlashcardProgress> findByCandidateAndFlashcard(
            @Param("candidateId") UUID candidateId,
            @Param("flashcardId") UUID flashcardId
    );

    @Query("SELECT p FROM FlashcardProgress p WHERE p.candidateId = :candidateId AND p.flashcard.flashcardSet.id = :setId")
    List<FlashcardProgress> findByCandidateAndSet(
            @Param("candidateId") UUID candidateId,
            @Param("setId") UUID setId
    );

    long countByCandidateIdAndIsKnown(UUID candidateId, Boolean isKnown);

    @Query("SELECT COUNT(p) FROM FlashcardProgress p WHERE p.candidateId = :candidateId AND p.flashcard.flashcardSet.id = :setId AND p.isKnown = true")
    long countMasteredInSet(@Param("candidateId") UUID candidateId, @Param("setId") UUID setId);
}
