package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.FlashcardAttemptItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptItemRepository extends JpaRepository<FlashcardAttemptItem, Long> {

    Optional<FlashcardAttemptItem> findByAttemptIdAndFlashcardId(Long attemptId, Long flashcardId);

    List<FlashcardAttemptItem> findByAttemptId(Long attemptId);

    @Query("SELECT COUNT(i) FROM FlashcardAttemptItem i JOIN i.attempt a WHERE a.candidateId = :candidateId AND i.isDifficult = false")
    long countMasteredCardsByCandidate(@Param("candidateId") UUID candidateId);

    @Query("SELECT COUNT(i) FROM FlashcardAttemptItem i JOIN i.attempt a WHERE a.candidateId = :candidateId")
    long countTotalCardsLearnedByCandidate(@Param("candidateId") UUID candidateId);

    long countByIsDifficultFalse();

    @Query("SELECT a.candidateId, COUNT(i), COALESCE(SUM(CASE WHEN i.isDifficult = false THEN 1 ELSE 0 END), 0) " +
           "FROM FlashcardAttemptItem i JOIN i.attempt a WHERE a.candidateId IN :candidateIds GROUP BY a.candidateId")
    List<Object[]> countTotalAndMasteredByCandidateIds(@Param("candidateIds") Collection<UUID> candidateIds);
}
