package com.devready.learning.flashcard.service;

import com.devready.learning.flashcard.dto.request.ReviewChallengeItemRequest;
import com.devready.learning.flashcard.dto.response.FlashcardChallengeResponse;

import java.util.UUID;

public interface FlashcardChallengeService {

    FlashcardChallengeResponse getOrCreateTodayChallenge(UUID candidateId);

    FlashcardChallengeResponse startChallenge(UUID candidateId, Long challengeId);

    FlashcardChallengeResponse reviewItem(UUID candidateId, Long itemId, ReviewChallengeItemRequest request);

    FlashcardChallengeResponse completeChallenge(UUID candidateId, Long challengeId);
}
