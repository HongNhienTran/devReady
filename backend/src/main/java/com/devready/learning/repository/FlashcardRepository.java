package com.devready.learning.repository;

import com.devready.learning.entity.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, UUID> {

    List<Flashcard> findByFlashcardSetIdOrderBySortOrderAsc(UUID setId);

    long countByFlashcardSetId(UUID setId);

    @Query("SELECT f FROM Flashcard f WHERE f.flashcardSet.id = :setId ORDER BY f.sortOrder ASC")
    List<Flashcard> findAllBySetId(@Param("setId") UUID setId);
}
