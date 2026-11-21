package com.devready.learning.flashcard.repository;

import com.devready.learning.flashcard.entity.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, Long>, JpaSpecificationExecutor<Flashcard> {

    List<Flashcard> findBySetIdOrderBySortOrderAsc(Long setId);

    Optional<Flashcard> findByIdAndSetId(Long id, Long setId);

    long countBySetId(Long setId);

    void deleteBySetId(Long setId);
}
