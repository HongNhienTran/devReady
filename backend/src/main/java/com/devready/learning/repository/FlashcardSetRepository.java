package com.devready.learning.repository;

import com.devready.learning.entity.FlashcardSet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FlashcardSetRepository extends JpaRepository<FlashcardSet, UUID> {

    @Query("SELECT s FROM FlashcardSet s WHERE " +
            "(:technology IS NULL OR LOWER(s.technology) = LOWER(:technology)) AND " +
            "(:level IS NULL OR s.level = 'ALL' OR s.level = :level) AND " +
            "(:position IS NULL OR s.targetPosition = 'ALL' OR s.targetPosition = :position) AND " +
            "(:search IS NULL OR LOWER(s.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(s.topic) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<FlashcardSet> searchSets(
            @Param("technology") String technology,
            @Param("level") String level,
            @Param("position") String position,
            @Param("search") String search,
            Pageable pageable
    );

    @Query("SELECT s FROM FlashcardSet s LEFT JOIN FETCH s.flashcards WHERE s.id = :id")
    Optional<FlashcardSet> findByIdWithFlashcards(@Param("id") UUID id);

    List<FlashcardSet> findByTechnologyIgnoreCase(String technology);

    @Query("SELECT DISTINCT s.technology FROM FlashcardSet s WHERE s.technology IS NOT NULL ORDER BY s.technology ASC")
    List<String> findDistinctTechnologies();
}
