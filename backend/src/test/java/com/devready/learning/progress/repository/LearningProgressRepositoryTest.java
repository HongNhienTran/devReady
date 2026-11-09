package com.devready.learning.progress.repository;

import com.devready.learning.progress.entity.LearningProgress;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.springframework.test.context.TestPropertySource;

@DataJpaTest
@TestPropertySource(properties = "spring.flyway.enabled=false")
class LearningProgressRepositoryTest {

    @Autowired
    private LearningProgressRepository learningProgressRepository;

    @Test
    void shouldSaveFindAndDeleteByCandidateId() {
        UUID candidateId = UUID.randomUUID();
        LearningProgress progress = LearningProgress.builder()
                .candidateId(candidateId)
                .updatedAt(LocalDateTime.now())
                .build();

        learningProgressRepository.saveAndFlush(progress);

        assertTrue(learningProgressRepository.existsById(candidateId));
        assertEquals(candidateId, learningProgressRepository.findById(candidateId).orElseThrow().getCandidateId());

        learningProgressRepository.deleteById(candidateId);
        assertTrue(learningProgressRepository.findById(candidateId).isEmpty());
    }
}
