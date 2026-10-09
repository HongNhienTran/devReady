package com.devready.learning.flashcard.service;

import com.devready.common.exception.BusinessException;
import com.devready.learning.flashcard.dto.request.StartStudySessionRequest;
import com.devready.learning.flashcard.dto.response.StudySessionProgressResponse;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardAttempt;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.flashcard.repository.FlashcardAttemptItemRepository;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import com.devready.learning.flashcard.service.impl.FlashcardServiceImpl;
import com.devready.learning.streak.service.LearningProgressService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FlashcardServiceImplTest {

    @Mock
    private FlashcardSetRepository flashcardSetRepository;

    @Mock
    private FlashcardRepository flashcardRepository;

    @Mock
    private FlashcardAttemptRepository flashcardAttemptRepository;

    @Mock
    private FlashcardAttemptItemRepository flashcardAttemptItemRepository;

    @Mock
    private LearningProgressService learningProgressService;

    @InjectMocks
    private FlashcardServiceImpl flashcardService;

    private UUID candidateId;
    private Long setId;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
        setId = 1L;
    }

    @Test
    void startStudySession_shouldCreateAttempt_andReturnCardsOrderedByDifficultyFirst() {
        FlashcardSet set = FlashcardSet.builder().id(setId).title("Java").topic("Java").total(2).build();
        Flashcard difficult = Flashcard.builder().id(2L).setId(setId).term("Difficult").definition("The hard one").sortOrder(1).build();
        Flashcard newCard = Flashcard.builder().id(3L).setId(setId).term("Fresh").definition("New card").sortOrder(2).build();

        when(flashcardSetRepository.findById(setId)).thenReturn(Optional.of(set));
        when(flashcardRepository.findBySetIdOrderBySortOrderAsc(setId)).thenReturn(List.of(difficult, newCard));
        when(flashcardAttemptRepository.findByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, AttemptStatus.IN_PROGRESS)).thenReturn(List.of());
        when(flashcardAttemptRepository.save(any(FlashcardAttempt.class))).thenAnswer(invocation -> invocation.getArgument(0));

        StartStudySessionRequest request = new StartStudySessionRequest();
        request.setFlashcardSetId(setId);

        var response = flashcardService.startStudySession(candidateId, request);

        assertNotNull(response);
        assertEquals(setId, response.getId());
        assertEquals(2, response.getCards().size());
        assertEquals(difficult.getId(), response.getCards().get(0).getId());
        assertEquals(AttemptStatus.IN_PROGRESS.name(), response.getAttemptStatus());
        verify(flashcardAttemptRepository, times(1)).save(any(FlashcardAttempt.class));
        verify(learningProgressService, times(1)).recordFlashcardStudy(candidateId);
    }

    @Test
    void getProgress_shouldReflectCandidateProgressAndCounts() {
        FlashcardSet set = FlashcardSet.builder().id(setId).title("Java").topic("Java").build();

        when(flashcardSetRepository.findById(setId)).thenReturn(Optional.of(set));
        when(flashcardRepository.countBySetId(setId)).thenReturn(3L);
        when(flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, AttemptStatus.COMPLETED)).thenReturn(1L);
        when(flashcardAttemptRepository.countDifficultCardsByCandidateAndSet(candidateId, setId)).thenReturn(1L);
        when(flashcardAttemptRepository.countMasteredCardsByCandidateAndSet(candidateId, setId)).thenReturn(2L);

        StudySessionProgressResponse progress = flashcardService.getStudyProgress(candidateId, setId);

        assertNotNull(progress);
        assertEquals(3, progress.getTotalCards());
        assertEquals(2, progress.getMasteredCards());
        assertEquals(1, progress.getDifficultCards());
    }

    @Test
    void getFlashcardSets_shouldReturnMappedSummaryForEachSet() {
        FlashcardSet set = FlashcardSet.builder().id(setId).title("JavaScript - Async").topic("JavaScript").targetPosition("FRONTEND_DEVELOPER").total(2).build();
        var page = new org.springframework.data.domain.PageImpl<>(List.of(set));

        when(flashcardSetRepository.findAll(any(org.springframework.data.jpa.domain.Specification.class), any(org.springframework.data.domain.Pageable.class))).thenReturn(page);
        when(flashcardRepository.countBySetId(setId)).thenReturn(2L);
        when(flashcardAttemptRepository.countMasteredCardsByCandidateAndSet(candidateId, setId)).thenReturn(1L);
        when(flashcardAttemptRepository.countDifficultCardsByCandidateAndSet(candidateId, setId)).thenReturn(0L);
        when(flashcardAttemptRepository.findByCandidateIdAndFlashcardSetIdOrderByStartedAtDesc(candidateId, setId)).thenReturn(List.of());
        when(flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, com.devready.learning.enums.AttemptStatus.COMPLETED)).thenReturn(0L);
        when(flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, com.devready.learning.enums.AttemptStatus.IN_PROGRESS)).thenReturn(0L);

        var response = flashcardService.getFlashcardSets(candidateId, null, null, null, null, org.springframework.data.domain.PageRequest.of(0, 10));

        assertNotNull(response);
        assertEquals(1, response.getTotalElements());
        assertEquals(setId, response.getContent().get(0).getId());
        assertEquals(2, response.getContent().get(0).getTotalCards());
        assertEquals(1, response.getContent().get(0).getMasteredCards());
        assertEquals("NEW", response.getContent().get(0).getStatus());
    }

    @Test
    void getFilterOptions_shouldReturnDistinctTechnologyAndPositionValues() {
        when(flashcardSetRepository.findDistinctTopics()).thenReturn(List.of("JavaScript", "React Native", "Java"));
        when(flashcardSetRepository.findDistinctTargetPositions()).thenReturn(List.of("FRONTEND_DEVELOPER", "BACKEND_DEVELOPER"));

        var response = flashcardService.getFilterOptions();

        assertNotNull(response);
        assertEquals(List.of("Java", "JavaScript", "React Native"), response.getTechnologies());
        assertEquals(List.of("BACKEND_DEVELOPER", "FRONTEND_DEVELOPER"), response.getPositions());
    }

    @Test
    void getFlashcardSets_shouldFilterByTechnologyAndPosition() {
        FlashcardSet jsSet = FlashcardSet.builder().id(2L).title("JavaScript UI").topic("JavaScript").targetPosition("FRONTEND_DEVELOPER").build();
        FlashcardSet javaSet = FlashcardSet.builder().id(3L).title("Java Spring").topic("Java").targetPosition("BACKEND_DEVELOPER").build();
        var page = new org.springframework.data.domain.PageImpl<>(List.of(jsSet));

        when(flashcardSetRepository.findAll(any(org.springframework.data.jpa.domain.Specification.class), any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(page);
        when(flashcardRepository.countBySetId(jsSet.getId())).thenReturn(2L);
        when(flashcardAttemptRepository.countMasteredCardsByCandidateAndSet(candidateId, jsSet.getId())).thenReturn(0L);
        when(flashcardAttemptRepository.countDifficultCardsByCandidateAndSet(candidateId, jsSet.getId())).thenReturn(0L);
        when(flashcardAttemptRepository.findByCandidateIdAndFlashcardSetIdOrderByStartedAtDesc(candidateId, jsSet.getId())).thenReturn(List.of());
        when(flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, jsSet.getId(), com.devready.learning.enums.AttemptStatus.COMPLETED)).thenReturn(0L);
        when(flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, jsSet.getId(), com.devready.learning.enums.AttemptStatus.IN_PROGRESS)).thenReturn(0L);

        var response = flashcardService.getFlashcardSets(candidateId, List.of("JavaScript"), null, List.of("FRONTEND_DEVELOPER"), null, org.springframework.data.domain.PageRequest.of(0, 10));

        assertNotNull(response);
        assertEquals(1, response.getTotalElements());
        assertEquals("JavaScript", response.getContent().get(0).getTopic());
        assertEquals("FRONTEND_DEVELOPER", response.getContent().get(0).getTargetPosition());
    }

    @Test
    void startStudySession_shouldRejectMissingSet() {
        when(flashcardSetRepository.findById(setId)).thenReturn(Optional.empty());

        StartStudySessionRequest request = new StartStudySessionRequest();
        request.setFlashcardSetId(setId);

        assertThrows(BusinessException.class, () -> flashcardService.startStudySession(candidateId, request));
    }
}
