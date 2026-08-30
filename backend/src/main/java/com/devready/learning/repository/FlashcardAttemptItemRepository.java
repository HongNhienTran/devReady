package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardAttemptItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptItemRepository extends JpaRepository<FlashcardAttemptItem, UUID> {

    List<FlashcardAttemptItem> findByAttemptId(UUID attemptId);

    @Query("SELECT i FROM FlashcardAttemptItem i WHERE i.attempt.id = :attemptId AND i.flashcard.id = :flashcardId")
    Optional<FlashcardAttemptItem> findByAttemptAndFlashcard(
            @Param("attemptId") UUID attemptId,
            @Param("flashcardId") UUID flashcardId
    );

    long countByAttemptIdAndIsDifficult(UUID attemptId, Boolean isDifficult);
}
