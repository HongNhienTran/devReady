package com.devready.learning.service;

import com.devready.learning.dto.request.ReviewChallengeItemRequest;
import com.devready.learning.dto.response.FlashcardChallengeResponse;

import java.util.UUID;

public interface FlashcardChallengeService {

    FlashcardChallengeResponse getOrCreateTodayChallenge(UUID candidateId);

    FlashcardChallengeResponse startChallenge(UUID candidateId, UUID challengeId);

    FlashcardChallengeResponse reviewItem(UUID candidateId, Long itemId, ReviewChallengeItemRequest request);

    FlashcardChallengeResponse completeChallenge(UUID candidateId, UUID challengeId);
}
