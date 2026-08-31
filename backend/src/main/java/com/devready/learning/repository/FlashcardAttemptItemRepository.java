package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardAttemptItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptItemRepository extends JpaRepository<FlashcardAttemptItem, UUID> {

    Optional<FlashcardAttemptItem> findByAttemptIdAndFlashcardId(UUID attemptId, UUID flashcardId);

    List<FlashcardAttemptItem> findByAttemptId(UUID attemptId);

    boolean existsByAttemptIdAndFlashcardId(UUID attemptId, UUID flashcardId);
}
