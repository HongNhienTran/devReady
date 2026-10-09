package com.devready.learning.flashcard.service;

import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.exception.BusinessException;
import com.devready.learning.flashcard.dto.request.ReviewChallengeItemRequest;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardAttempt;
import com.devready.learning.flashcard.entity.FlashcardAttemptItem;
import com.devready.learning.flashcard.entity.FlashcardChallenge;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.flashcard.enums.ChallengeStatus;
import com.devready.learning.flashcard.repository.FlashcardAttemptItemRepository;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardChallengeRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.service.impl.FlashcardChallengeServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FlashcardChallengeServiceImplTest {

    @Mock
    private CandidateRepository candidateRepository;
    @Mock
    private FlashcardChallengeRepository challengeRepository;
    @Mock
    private FlashcardAttemptRepository attemptRepository;
    @Mock
    private FlashcardAttemptItemRepository itemRepository;
    @Mock
    private FlashcardRepository flashcardRepository;

    @InjectMocks
    private FlashcardChallengeServiceImpl service;

    private UUID candidateId;
    private Long challengeId;
    private FlashcardChallenge challenge;
    private FlashcardAttempt attempt;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
        challengeId = 11L;
        challenge = FlashcardChallenge.builder()
                .id(challengeId)
                .candidateId(candidateId)
                .title("Daily")
                .status(ChallengeStatus.PENDING)
                .challengeDate(LocalDate.of(2026, 9, 2))
                .build();
        attempt = FlashcardAttempt.builder()
                .id(7L)
                .candidateId(candidateId)
                .challengeId(challengeId)
                .status(AttemptStatus.IN_PROGRESS)
                .build();
    }

    @Test
    void getOrCreateTodayChallenge_createsOneAttemptWithDistinctEligibleCards() {
        when(candidateRepository.existsById(candidateId)).thenReturn(true);
        when(challengeRepository.findByCandidateIdAndChallengeDate(eq(candidateId), any(LocalDate.class)))
                .thenReturn(Optional.empty(), Optional.of(challenge));
        when(challengeRepository.insertIfAbsent(eq(candidateId), any(), any(), any(), any(), any())).thenReturn(1);
        when(attemptRepository.findByChallengeIdAndCandidateId(challengeId, candidateId))
                .thenReturn(Optional.empty(), Optional.of(attempt));
        when(attemptRepository.insertForChallengeIfAbsent(eq(candidateId), eq(challengeId), any(), eq("IN_PROGRESS")))
            .thenReturn(1);
        Long cardId = 21L;
        Flashcard card = Flashcard.builder().id(cardId).term("term").definition("definition").build();
        when(flashcardRepository.findEligibleForDailyChallenge(candidateId)).thenReturn(List.of(card, card));
        when(itemRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));
        FlashcardAttemptItem savedItem = FlashcardAttemptItem.builder().id(9L).attemptId(7L)
            .flashcardId(cardId).isDifficult(true).build();
        when(itemRepository.findByAttemptId(7L)).thenReturn(List.of(savedItem));
        when(flashcardRepository.findAllById(any())).thenReturn(List.of(card));

        var response = service.getOrCreateTodayChallenge(candidateId);

        assertEquals(1, response.getItemCount());
        verify(challengeRepository).insertIfAbsent(eq(candidateId), any(), any(), eq("PENDING"), any(), any());
        ArgumentCaptor<List<FlashcardAttemptItem>> captor = ArgumentCaptor.forClass(List.class);
        verify(itemRepository).saveAll(captor.capture());
        assertEquals(1, captor.getValue().size());
    }

    @Test
    void getOrCreateTodayChallenge_returnsExistingChallengeWithoutCreatingAnother() {
        when(candidateRepository.existsById(candidateId)).thenReturn(true);
        when(challengeRepository.findByCandidateIdAndChallengeDate(eq(candidateId), any(LocalDate.class)))
                .thenReturn(Optional.of(challenge));
        when(attemptRepository.findByChallengeIdAndCandidateId(challengeId, candidateId)).thenReturn(Optional.of(attempt));
        when(itemRepository.findByAttemptId(7L)).thenReturn(List.of());
        when(flashcardRepository.findAllById(any())).thenReturn(List.of());

        service.getOrCreateTodayChallenge(candidateId);

        verify(challengeRepository, never()).insertIfAbsent(any(), any(), any(), any(), any(), any());
        verify(attemptRepository, never()).insertForChallengeIfAbsent(any(), any(), any(), any());
    }

    @Test
    void startChallenge_movesPendingToInProgress() {
        when(challengeRepository.findByIdAndCandidateId(challengeId, candidateId)).thenReturn(Optional.of(challenge));
        when(attemptRepository.findByChallengeIdAndCandidateId(challengeId, candidateId)).thenReturn(Optional.of(attempt));
        when(itemRepository.findByAttemptId(7L)).thenReturn(List.of());
        when(flashcardRepository.findAllById(any())).thenReturn(List.of());

        var response = service.startChallenge(candidateId, challengeId);

        assertEquals("IN_PROGRESS", response.getStatus());
        verify(challengeRepository).save(challenge);
    }

    @Test
    void reviewItem_rejectsItemOwnedByAnotherCandidate() {
        FlashcardAttemptItem item = FlashcardAttemptItem.builder().id(8L).attemptId(7L).build();
        when(itemRepository.findById(8L)).thenReturn(Optional.of(item));
        when(attemptRepository.findByIdAndCandidateId(7L, candidateId)).thenReturn(Optional.empty());

        ReviewChallengeItemRequest request = new ReviewChallengeItemRequest();
        request.setIsDifficult(false);

        assertThrows(BusinessException.class, () -> service.reviewItem(candidateId, 8L, request));
        verify(itemRepository, never()).save(any());
    }

    @Test
    void reviewItem_updatesOnlyCandidateHistoryWhenMastered() {
        FlashcardAttemptItem item = FlashcardAttemptItem.builder().id(8L).attemptId(7L)
                .flashcardId(22L).isDifficult(true).build();
        challenge.setStatus(ChallengeStatus.IN_PROGRESS);
        when(itemRepository.findById(8L)).thenReturn(Optional.of(item));
        when(attemptRepository.findByIdAndCandidateId(7L, candidateId)).thenReturn(Optional.of(attempt));
        when(challengeRepository.findByIdAndCandidateId(challengeId, candidateId)).thenReturn(Optional.of(challenge));

        ReviewChallengeItemRequest request = new ReviewChallengeItemRequest();
        request.setIsDifficult(false);

        service.reviewItem(candidateId, 8L, request);

        verify(itemRepository).updateDifficultyForCandidateAndFlashcard(candidateId, item.getFlashcardId(), false);
        assertEquals(false, item.getIsDifficult());
    }

    @Test
    void completeChallenge_rejectsPendingChallenge() {
        when(challengeRepository.findByIdAndCandidateId(challengeId, candidateId)).thenReturn(Optional.of(challenge));

        assertThrows(BusinessException.class, () -> service.completeChallenge(candidateId, challengeId));
        verify(challengeRepository, never()).save(any());
    }

    @Test
    void reviewItem_rejectsCompletedChallenge() {
        challenge.setStatus(ChallengeStatus.COMPLETED);
        FlashcardAttemptItem item = FlashcardAttemptItem.builder().id(8L).attemptId(7L).build();
        when(itemRepository.findById(8L)).thenReturn(Optional.of(item));
        when(attemptRepository.findByIdAndCandidateId(7L, candidateId)).thenReturn(Optional.of(attempt));
        when(challengeRepository.findByIdAndCandidateId(challengeId, candidateId)).thenReturn(Optional.of(challenge));

        ReviewChallengeItemRequest request = new ReviewChallengeItemRequest();
        request.setIsDifficult(true);

        assertThrows(BusinessException.class, () -> service.reviewItem(candidateId, 8L, request));
        verify(itemRepository, never()).save(any());
    }
}
