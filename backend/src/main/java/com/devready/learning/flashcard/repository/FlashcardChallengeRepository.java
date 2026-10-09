package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.FlashcardChallenge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardChallengeRepository extends JpaRepository<FlashcardChallenge, Long> {

    Optional<FlashcardChallenge> findByCandidateIdAndChallengeDate(UUID candidateId, LocalDate challengeDate);

    Optional<FlashcardChallenge> findByIdAndCandidateId(Long id, UUID candidateId);

    @Modifying
    @Query(value = """
            INSERT INTO flashcard_challenges
                (candidate_id, title, description, status, generated_at, challenge_date)
            VALUES (:candidateId, :title, :description, :status, :generatedAt, :challengeDate)
            ON CONFLICT (candidate_id, challenge_date) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(@Param("candidateId") UUID candidateId,
                       @Param("title") String title,
                       @Param("description") String description,
                       @Param("status") String status,
                       @Param("generatedAt") Instant generatedAt,
                       @Param("challengeDate") LocalDate challengeDate);
}
