package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.FlashcardAttempt;
import com.devready.learning.enums.AttemptStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptRepository extends JpaRepository<FlashcardAttempt, Long> {

    List<FlashcardAttempt> findByCandidateIdAndFlashcardSetIdOrderByStartedAtDesc(UUID candidateId, Long flashcardSetId);

    List<FlashcardAttempt> findByCandidateIdOrderByStartedAtDesc(UUID candidateId);

    long countByFlashcardSetId(Long flashcardSetId);

        Optional<FlashcardAttempt> findByIdAndCandidateId(Long id, UUID candidateId);

        Optional<FlashcardAttempt> findByChallengeIdAndCandidateId(Long challengeId, UUID candidateId);

            @Modifying
            @Query(value = """
                INSERT INTO flashcard_attempts (candidate_id, challenge_id, started_at, status)
                VALUES (:candidateId, :challengeId, :startedAt, :status)
                ON CONFLICT (challenge_id) DO NOTHING
                """, nativeQuery = true)
            int insertForChallengeIfAbsent(@Param("candidateId") UUID candidateId,
                            @Param("challengeId") Long challengeId,
                            @Param("startedAt") java.time.Instant startedAt,
                            @Param("status") String status);

        boolean existsByIdAndCandidateId(Long id, UUID candidateId);

    long countByCandidateIdAndFlashcardSetIdAndStatus(UUID candidateId, Long flashcardSetId, AttemptStatus status);

    @Query("SELECT COUNT(DISTINCT i.flashcardId) FROM FlashcardAttemptItem i JOIN FlashcardAttempt a ON a.id = i.attemptId " +
            "WHERE a.candidateId = :candidateId AND a.flashcardSetId = :setId AND i.isDifficult = true")
    long countDifficultCardsByCandidateAndSet(@Param("candidateId") UUID candidateId, @Param("setId") Long setId);

    @Query("SELECT COUNT(DISTINCT i.flashcardId) FROM FlashcardAttemptItem i JOIN FlashcardAttempt a ON a.id = i.attemptId " +
            "WHERE a.candidateId = :candidateId AND a.flashcardSetId = :setId AND i.isDifficult = false")
    long countMasteredCardsByCandidateAndSet(@Param("candidateId") UUID candidateId, @Param("setId") Long setId);

    @Query("SELECT fa FROM FlashcardAttempt fa WHERE fa.candidateId = :candidateId AND fa.status = :status ORDER BY fa.startedAt DESC")
    List<FlashcardAttempt> findByCandidateIdAndStatus(@Param("candidateId") UUID candidateId, @Param("status") AttemptStatus status);

    @Query("SELECT fa FROM FlashcardAttempt fa WHERE fa.candidateId = :candidateId AND fa.flashcardSetId = :setId AND fa.status = :status ORDER BY fa.startedAt DESC")
    List<FlashcardAttempt> findByCandidateIdAndFlashcardSetIdAndStatus(@Param("candidateId") UUID candidateId, @Param("setId") Long setId, @Param("status") AttemptStatus status);
}
