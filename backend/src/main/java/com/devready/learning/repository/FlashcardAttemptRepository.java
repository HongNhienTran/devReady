package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptRepository extends JpaRepository<FlashcardAttempt, UUID> {

    List<FlashcardAttempt> findByCandidateIdOrderByStartedAtDesc(UUID candidateId);

    @Query("SELECT a FROM FlashcardAttempt a WHERE a.candidateId = :candidateId AND a.flashcardSet.id = :setId AND a.status = 'IN_PROGRESS' ORDER BY a.startedAt DESC")
    List<FlashcardAttempt> findActiveAttempts(@Param("candidateId") UUID candidateId, @Param("setId") UUID setId);

    @Query("SELECT a FROM FlashcardAttempt a LEFT JOIN FETCH a.items WHERE a.id = :id")
    Optional<FlashcardAttempt> findByIdWithItems(@Param("id") UUID id);

    long countByCandidateIdAndStatus(UUID candidateId, String status);
}
