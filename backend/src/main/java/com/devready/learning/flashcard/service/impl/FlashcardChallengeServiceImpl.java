package com.devready.learning.flashcard.service.impl;

import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.flashcard.dto.request.ReviewChallengeItemRequest;
import com.devready.learning.flashcard.dto.response.FlashcardChallengeItemResponse;
import com.devready.learning.flashcard.dto.response.FlashcardChallengeResponse;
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
import com.devready.learning.flashcard.service.FlashcardChallengeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FlashcardChallengeServiceImpl implements FlashcardChallengeService {

    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final String TITLE = "Daily Flashcard Challenge";
    private static final String DESCRIPTION = "Flashcards for today";

    private final CandidateRepository candidateRepository;
    private final FlashcardChallengeRepository challengeRepository;
    private final FlashcardAttemptRepository attemptRepository;
    private final FlashcardAttemptItemRepository itemRepository;
    private final FlashcardRepository flashcardRepository;

    @Override
    @Transactional
    public FlashcardChallengeResponse getOrCreateTodayChallenge(UUID candidateId) {
        ensureCandidateExists(candidateId);
        ZonedDateTime now = ZonedDateTime.now(BUSINESS_ZONE);
        var challengeDate = now.toLocalDate();

        FlashcardChallenge challenge = challengeRepository.findByCandidateIdAndChallengeDate(candidateId, challengeDate)
                .orElseGet(() -> createChallenge(candidateId, challengeDate, now.toInstant()));
        ensureAttemptAndItems(challenge, candidateId, now.toInstant());
        return toResponse(challenge, candidateId);
    }

    @Override
    @Transactional
    public FlashcardChallengeResponse startChallenge(UUID candidateId, Long challengeId) {
        FlashcardChallenge challenge = getOwnedChallenge(candidateId, challengeId);
        if (challenge.getStatus() == ChallengeStatus.PENDING) {
            Instant now = Instant.now();
            challenge.setStatus(ChallengeStatus.IN_PROGRESS);
            challenge.setStartedAt(now);
            challengeRepository.save(challenge);
        }
        return toResponse(challenge, candidateId);
    }

    @Override
    @Transactional
    public FlashcardChallengeResponse reviewItem(UUID candidateId, Long itemId, ReviewChallengeItemRequest request) {
        FlashcardAttemptItem item = itemRepository.findById(itemId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy item của challenge"));
        FlashcardAttempt attempt = attemptRepository.findByIdAndCandidateId(item.getAttemptId(), candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.FORBIDDEN, "Item không thuộc về ứng viên hiện tại"));
        FlashcardChallenge challenge = getOwnedChallenge(candidateId, attempt.getChallengeId());
        if (challenge.getStatus() == ChallengeStatus.COMPLETED) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Challenge đã hoàn thành, không thể đánh giá thêm");
        }
        if (challenge.getStatus() != ChallengeStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Challenge chưa được bắt đầu");
        }

        boolean isDifficult = request.getIsDifficult();
        item.setIsDifficult(isDifficult);
        itemRepository.save(item);
        if (!isDifficult) {
            itemRepository.updateDifficultyForCandidateAndFlashcard(candidateId, item.getFlashcardId(), false);
        }
        return toResponse(challenge, candidateId);
    }

    @Override
    @Transactional
    public FlashcardChallengeResponse completeChallenge(UUID candidateId, Long challengeId) {
        FlashcardChallenge challenge = getOwnedChallenge(candidateId, challengeId);
        if (challenge.getStatus() == ChallengeStatus.PENDING) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Challenge chưa được bắt đầu");
        }
        if (challenge.getStatus() == ChallengeStatus.IN_PROGRESS) {
            Instant now = Instant.now();
            challenge.setStatus(ChallengeStatus.COMPLETED);
            challenge.setCompletedAt(now);
            challengeRepository.save(challenge);
            attemptRepository.findByChallengeIdAndCandidateId(challengeId, candidateId).ifPresent(attempt -> {
                attempt.setStatus(AttemptStatus.COMPLETED);
                attempt.setCompletedAt(now);
                attemptRepository.save(attempt);
            });
        }
        return toResponse(challenge, candidateId);
    }

    private FlashcardChallenge createChallenge(UUID candidateId, java.time.LocalDate challengeDate, Instant generatedAt) {
        challengeRepository.insertIfAbsent(candidateId, TITLE, DESCRIPTION,
                ChallengeStatus.PENDING.name(), generatedAt, challengeDate);
        return challengeRepository.findByCandidateIdAndChallengeDate(candidateId, challengeDate)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không thể tạo daily challenge"));
    }

    private void ensureAttemptAndItems(FlashcardChallenge challenge, UUID candidateId, Instant now) {
        if (attemptRepository.findByChallengeIdAndCandidateId(challenge.getId(), candidateId).isPresent()) {
            return;
        }

        int inserted = attemptRepository.insertForChallengeIfAbsent(candidateId, challenge.getId(), now,
            AttemptStatus.IN_PROGRESS.name());
        FlashcardAttempt attempt = attemptRepository.findByChallengeIdAndCandidateId(challenge.getId(), candidateId)
            .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không thể tạo attempt cho daily challenge"));
        if (inserted == 0) {
            return;
        }

        List<Flashcard> cards = flashcardRepository.findEligibleForDailyChallenge(candidateId);
        List<FlashcardAttemptItem> items = cards.stream()
                .collect(Collectors.toMap(Flashcard::getId, card -> card, (first, ignored) -> first))
                .values()
                .stream()
                .map(card -> FlashcardAttemptItem.builder()
                        .attemptId(attempt.getId())
                        .flashcardId(card.getId())
                        .isDifficult(Boolean.TRUE)
                        .build())
                .toList();
        itemRepository.saveAll(items);
    }

    private FlashcardChallenge getOwnedChallenge(UUID candidateId, Long challengeId) {
        return challengeRepository.findByIdAndCandidateId(challengeId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.FORBIDDEN, "Challenge không thuộc về ứng viên hiện tại"));
    }

    private FlashcardChallengeResponse toResponse(FlashcardChallenge challenge, UUID candidateId) {
        FlashcardAttempt attempt = attemptRepository.findByChallengeIdAndCandidateId(challenge.getId(), candidateId).orElse(null);
        List<FlashcardAttemptItem> items = attempt == null ? List.of() : itemRepository.findByAttemptId(attempt.getId());
        Map<Long, Flashcard> cardsById = flashcardRepository.findAllById(items.stream()
                        .map(FlashcardAttemptItem::getFlashcardId)
                        .toList())
                .stream()
                .collect(Collectors.toMap(Flashcard::getId, card -> card));
        List<FlashcardChallengeItemResponse> responseItems = items.stream()
                .filter(item -> cardsById.containsKey(item.getFlashcardId()))
                .map(item -> FlashcardChallengeItemResponse.fromEntities(item, cardsById.get(item.getFlashcardId())))
                .toList();
        return FlashcardChallengeResponse.fromEntity(challenge, attempt == null ? null : attempt.getId(), responseItems);
    }

    private void ensureCandidateExists(UUID candidateId) {
        if (!candidateRepository.existsById(candidateId)) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND, "Ứng viên không tồn tại");
        }
    }
}
