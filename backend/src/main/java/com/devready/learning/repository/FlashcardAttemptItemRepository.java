package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardAttemptItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardAttemptItemRepository extends JpaRepository<FlashcardAttemptItem, Long> {

    Optional<FlashcardAttemptItem> findByAttemptIdAndFlashcardId(Long attemptId, UUID flashcardId);

    List<FlashcardAttemptItem> findByAttemptId(Long attemptId);

    boolean existsByAttemptIdAndFlashcardId(Long attemptId, UUID flashcardId);
}
