package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardSet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface FlashcardSetRepository extends JpaRepository<FlashcardSet, UUID> {

    Page<FlashcardSet> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    Page<FlashcardSet> findByTopicContainingIgnoreCase(String topic, Pageable pageable);

    Page<FlashcardSet> findByTargetPositionIgnoreCase(String targetPosition, Pageable pageable);

    Page<FlashcardSet> findByTitleContainingIgnoreCaseAndTopicContainingIgnoreCase(String title, String topic, Pageable pageable);

    Page<FlashcardSet> findByTitleContainingIgnoreCaseAndTargetPositionIgnoreCase(String title, String targetPosition, Pageable pageable);

    Page<FlashcardSet> findByTopicContainingIgnoreCaseAndTargetPositionIgnoreCase(String topic, String targetPosition, Pageable pageable);

    Page<FlashcardSet> findByTitleContainingIgnoreCaseAndTopicContainingIgnoreCaseAndTargetPositionIgnoreCase(
            String title, String topic, String targetPosition, Pageable pageable);
}
