package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardSet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface FlashcardSetRepository extends JpaRepository<FlashcardSet, UUID> {

    Page<FlashcardSet> findByTechnologyContainingIgnoreCase(String technology, Pageable pageable);

    Page<FlashcardSet> findByLevelIgnoreCase(String level, Pageable pageable);

    Page<FlashcardSet> findByTargetPositionIgnoreCase(String targetPosition, Pageable pageable);

    Page<FlashcardSet> findByTechnologyContainingIgnoreCaseAndLevelIgnoreCaseAndTargetPositionIgnoreCase(
            String technology, String level, String targetPosition, Pageable pageable);
}
