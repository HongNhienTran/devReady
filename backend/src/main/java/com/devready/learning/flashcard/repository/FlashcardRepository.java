package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

import java.util.List;
import java.util.Optional;
@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, Long>, JpaSpecificationExecutor<Flashcard> {

        List<Flashcard> findBySetIdOrderBySortOrderAsc(Long setId);

        Optional<Flashcard> findByIdAndSetId(Long id, Long setId);

        long countBySetId(Long setId);

        void deleteBySetId(Long setId);

    @Query("SELECT f FROM Flashcard f WHERE f.setId = :setId AND f.id NOT IN " +
            "(SELECT i.flashcardId FROM FlashcardAttemptItem i JOIN FlashcardAttempt a ON a.id = i.attemptId " +
            "WHERE a.candidateId = :candidateId AND a.flashcardSetId = :setId)")
    List<Flashcard> findUnseenByCandidateAndSet(@Param("candidateId") UUID candidateId, @Param("setId") Long setId);

    @Query("SELECT f FROM Flashcard f WHERE f.setId = :setId AND f.id IN " +
            "(SELECT i.flashcardId FROM FlashcardAttemptItem i JOIN FlashcardAttempt a ON a.id = i.attemptId " +
            "WHERE a.candidateId = :candidateId AND a.flashcardSetId = :setId AND i.isDifficult = true)")
        List<Flashcard> findDifficultByCandidateAndSet(@Param("candidateId") UUID candidateId, @Param("setId") Long setId);

                @Query(value = """
                                                SELECT f.*
                                                FROM flashcards f
                                                WHERE NOT EXISTS (
                                                                SELECT 1
                                                                FROM flashcard_attempt_items i
                                                                JOIN flashcard_attempts a ON a.id = i.attempt_id
                                                                WHERE a.candidate_id = :candidateId
                                                                        AND i.flashcard_id = f.id
                                                )
                                                OR COALESCE((
                                                                SELECT i.is_difficult
                                                                FROM flashcard_attempt_items i
                                                                JOIN flashcard_attempts a ON a.id = i.attempt_id
                                                                WHERE a.candidate_id = :candidateId
                                                                        AND i.flashcard_id = f.id
                                                                ORDER BY i.id DESC
                                                                LIMIT 1
                                                ), true) = true
                                                ORDER BY f.sort_order ASC, f.id ASC
                                                LIMIT 10
                                                """, nativeQuery = true)
                List<Flashcard> findEligibleForDailyChallenge(@Param("candidateId") UUID candidateId);
}
