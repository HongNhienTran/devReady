package com.devready.learning.streak.service;

import com.devready.common.exception.BusinessException;
import com.devready.learning.streak.dto.request.LearningProgressUpdateRequest;
import com.devready.learning.streak.dto.response.LearningProgressResponse;
import com.devready.learning.streak.entity.LearningProgress;
import com.devready.learning.streak.repository.LearningProgressRepository;
import com.devready.learning.streak.service.impl.LearningProgressServiceImpl;
import com.devready.candidate.repository.CandidateRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LearningProgressServiceImplTest {

    @Mock
    private LearningProgressRepository learningProgressRepository;

    @Mock
    private CandidateRepository candidateRepository;

    @InjectMocks
    private LearningProgressServiceImpl learningProgressService;

    private UUID candidateId;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
    }

    @Test
    void createLearningProgress_shouldInitializeCountersAndTimestamp() {
        when(candidateRepository.existsById(candidateId)).thenReturn(true);
        when(learningProgressRepository.existsById(candidateId)).thenReturn(false);
        when(learningProgressRepository.save(any(LearningProgress.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        LearningProgressResponse response = learningProgressService.createLearningProgress(candidateId);

        assertEquals(candidateId, response.getCandidateId());
        assertEquals(0, response.getStreak());
        assertEquals(0, response.getTotalFlashcards());
        assertEquals(0, response.getTotalQuizzes());
        assertEquals(0, response.getTotalInterviews());
        assertNotNull(response.getUpdatedAt());
    }

    @Test
    void getOrCreateLearningProgress_shouldReturnExistingProgress() {
        when(candidateRepository.existsById(candidateId)).thenReturn(true);
        LearningProgress progress = LearningProgress.builder()
                .candidateId(candidateId)
                .streak(4)
                .totalFlashcards(12)
                .totalQuizzes(3)
                .totalInterviews(1)
                .updatedAt(LocalDateTime.now())
                .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));

        LearningProgressResponse response = learningProgressService.getOrCreateLearningProgress(candidateId);

        assertEquals(4, response.getStreak());
        assertEquals(12, response.getTotalFlashcards());
    }

    @Test
    void updateLearningProgress_shouldUpdateCountersAndTimestamp() {
        when(candidateRepository.existsById(candidateId)).thenReturn(true);
        LocalDateTime previousUpdate = LocalDateTime.now().minusDays(1);
        LearningProgress progress = LearningProgress.builder()
                .candidateId(candidateId)
                .updatedAt(previousUpdate)
                .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));
        when(learningProgressRepository.save(any(LearningProgress.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        LearningProgressUpdateRequest request = new LearningProgressUpdateRequest();
        request.setStreak(7);
        request.setTotalFlashcards(20);
        request.setTotalQuizzes(5);
        request.setTotalInterviews(2);

        LearningProgressResponse response = learningProgressService.updateLearningProgress(candidateId, request);

        assertEquals(7, response.getStreak());
        assertEquals(20, response.getTotalFlashcards());
        assertEquals(5, response.getTotalQuizzes());
        assertEquals(2, response.getTotalInterviews());
        assertNotNull(response.getUpdatedAt());
        org.junit.jupiter.api.Assertions.assertTrue(response.getUpdatedAt().isAfter(previousUpdate));
    }

    @Test
    void updateLearningProgress_shouldRejectNegativeCounters() {
        when(candidateRepository.existsById(candidateId)).thenReturn(true);
        LearningProgressUpdateRequest request = new LearningProgressUpdateRequest();
        request.setTotalQuizzes(-1);

        assertThrows(BusinessException.class,
                () -> learningProgressService.updateLearningProgress(candidateId, request));
    }

    @Test
    void getLearningProgress_shouldRejectMissingProgress() {
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.empty());

        assertThrows(BusinessException.class,
                () -> learningProgressService.getLearningProgress(candidateId));
    }

    @Test
    void getLearningProgress_shouldShowZeroAfterMissedDayWithoutChangingLastStudyDate() {
        LocalDateTime lastStudy = LocalDateTime.now().minusDays(2);
        LearningProgress progress = LearningProgress.builder()
                .candidateId(candidateId)
                .streak(3)
                .updatedAt(lastStudy)
                .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));

        LearningProgressResponse response = learningProgressService.getLearningProgress(candidateId);

        assertEquals(0, response.getStreak());
        assertEquals(lastStudy, response.getUpdatedAt());
    }

    @Test
    void getLearningProgress_shouldKeepYesterdayStreakDuringMissedDay() {
        LearningProgress progress = LearningProgress.builder()
                .candidateId(candidateId)
                .streak(2)
                .updatedAt(LocalDateTime.now().minusDays(1))
                .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));

        LearningProgressResponse response = learningProgressService.getLearningProgress(candidateId);

        assertEquals(2, response.getStreak());
    }

        @Test
        void recordFlashcardStudy_shouldStartStreakAtOneForNewProgress() {
            when(candidateRepository.existsById(candidateId)).thenReturn(true);
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.empty());
        when(learningProgressRepository.save(any(LearningProgress.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        LearningProgressResponse response = learningProgressService.recordFlashcardStudy(candidateId);

        assertEquals(1, response.getStreak());
        assertNotNull(response.getUpdatedAt());
        }

        @Test
        void recordFlashcardStudy_shouldNotIncrementTwiceOnSameDay() {
            when(candidateRepository.existsById(candidateId)).thenReturn(true);
        LearningProgress progress = LearningProgress.builder()
            .candidateId(candidateId)
            .streak(3)
            .updatedAt(LocalDateTime.now())
            .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));
        when(learningProgressRepository.save(any(LearningProgress.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        LearningProgressResponse response = learningProgressService.recordFlashcardStudy(candidateId);

        assertEquals(3, response.getStreak());
        }

        @Test
        void recordFlashcardStudy_shouldIncrementAfterYesterday() {
            when(candidateRepository.existsById(candidateId)).thenReturn(true);
        LearningProgress progress = LearningProgress.builder()
            .candidateId(candidateId)
            .streak(3)
            .updatedAt(LocalDateTime.now().minusDays(1))
            .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));
        when(learningProgressRepository.save(any(LearningProgress.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        LearningProgressResponse response = learningProgressService.recordFlashcardStudy(candidateId);

        assertEquals(4, response.getStreak());
        }

        @Test
        void recordFlashcardStudy_shouldResetToOneAfterMissedDay() {
            when(candidateRepository.existsById(candidateId)).thenReturn(true);
        LearningProgress progress = LearningProgress.builder()
            .candidateId(candidateId)
            .streak(3)
            .updatedAt(LocalDateTime.now().minusDays(2))
            .build();
        when(learningProgressRepository.findById(candidateId)).thenReturn(Optional.of(progress));
        when(learningProgressRepository.save(any(LearningProgress.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        LearningProgressResponse response = learningProgressService.recordFlashcardStudy(candidateId);

        assertEquals(1, response.getStreak());
        }

    @Test
    void createLearningProgress_shouldRejectMissingCandidate() {
        when(candidateRepository.existsById(candidateId)).thenReturn(false);

        assertThrows(BusinessException.class,
                () -> learningProgressService.createLearningProgress(candidateId));
    }
}
