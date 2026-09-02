package com.devready.learning.streak.service;

import com.devready.learning.streak.dto.request.LearningProgressUpdateRequest;
import com.devready.learning.streak.dto.response.LearningProgressResponse;

import java.util.UUID;

public interface LearningProgressService {

    LearningProgressResponse getLearningProgress(UUID candidateId);

    LearningProgressResponse createLearningProgress(UUID candidateId);

    LearningProgressResponse updateLearningProgress(UUID candidateId, LearningProgressUpdateRequest request);

    LearningProgressResponse getOrCreateLearningProgress(UUID candidateId);

    LearningProgressResponse recordFlashcardStudy(UUID candidateId);
}
