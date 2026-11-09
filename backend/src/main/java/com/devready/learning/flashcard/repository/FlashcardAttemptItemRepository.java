package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.FlashcardAttemptItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptItemRepository extends JpaRepository<FlashcardAttemptItem, Long> {

        Optional<FlashcardAttemptItem> findByAttemptIdAndFlashcardId(Long attemptId, Long flashcardId);

    List<FlashcardAttemptItem> findByAttemptId(Long attemptId);

        boolean existsByAttemptIdAndFlashcardId(Long attemptId, Long flashcardId);

    @Modifying
    @Query(value = "UPDATE flashcard_attempt_items SET is_difficult = :isDifficult " +
            "WHERE flashcard_id = :flashcardId AND attempt_id IN " +
            "(SELECT id FROM flashcard_attempts WHERE candidate_id = :candidateId)", nativeQuery = true)
    int updateDifficultyForCandidateAndFlashcard(@Param("candidateId") UUID candidateId,
                                                  @Param("flashcardId") Long flashcardId,
                                                  @Param("isDifficult") boolean isDifficult);

    @Query("SELECT COUNT(i) FROM FlashcardAttemptItem i JOIN i.attempt a WHERE a.candidateId = :candidateId AND i.isDifficult = false")
    long countMasteredCardsByCandidate(@Param("candidateId") UUID candidateId);

    @Query("SELECT COUNT(i) FROM FlashcardAttemptItem i JOIN i.attempt a WHERE a.candidateId = :candidateId")
    long countTotalCardsLearnedByCandidate(@Param("candidateId") UUID candidateId);

    long countByIsDifficultFalse();
}
