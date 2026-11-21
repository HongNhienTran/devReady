package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.FlashcardSet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FlashcardSetRepository extends JpaRepository<FlashcardSet, Long>, JpaSpecificationExecutor<FlashcardSet> {

    boolean existsByTitleIgnoreCase(String title);

    boolean existsByTitleIgnoreCaseAndIdNot(String title, Long id);

    @Query("SELECT DISTINCT f.topic FROM FlashcardSet f WHERE f.topic IS NOT NULL AND TRIM(f.topic) <> '' ORDER BY f.topic ASC")
    List<String> findDistinctTopics();

    @Query("SELECT DISTINCT f.targetPosition FROM FlashcardSet f WHERE f.targetPosition IS NOT NULL AND TRIM(f.targetPosition) <> '' ORDER BY f.targetPosition ASC")
    List<String> findDistinctTargetPositions();
}
