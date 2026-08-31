package com.devready.learning.repository;

import com.devready.learning.entity.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, UUID> {

    List<Flashcard> findBySetIdOrderBySortOrderAsc(UUID setId);

    Optional<Flashcard> findByIdAndSetId(UUID id, UUID setId);

    long countBySetId(UUID setId);

    @Query("SELECT f FROM Flashcard f WHERE f.setId = :setId AND f.id NOT IN " +
            "(SELECT i.flashcardId FROM FlashcardAttemptItem i JOIN FlashcardAttempt a ON a.id = i.attemptId " +
            "WHERE a.candidateId = :candidateId AND a.flashcardSetId = :setId)")
    List<Flashcard> findUnseenByCandidateAndSet(@Param("candidateId") UUID candidateId, @Param("setId") UUID setId);

    @Query("SELECT f FROM Flashcard f WHERE f.setId = :setId AND f.id IN " +
            "(SELECT i.flashcardId FROM FlashcardAttemptItem i JOIN FlashcardAttempt a ON a.id = i.attemptId " +
            "WHERE a.candidateId = :candidateId AND a.flashcardSetId = :setId AND i.isDifficult = true)")
    List<Flashcard> findDifficultByCandidateAndSet(@Param("candidateId") UUID candidateId, @Param("setId") UUID setId);
}
