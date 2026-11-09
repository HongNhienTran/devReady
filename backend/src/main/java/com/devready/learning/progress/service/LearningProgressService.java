package com.devready.learning.progress.service;

import com.devready.learning.progress.dto.request.LearningProgressUpdateRequest;
import com.devready.learning.progress.dto.response.LearningProgressResponse;

import java.util.UUID;

public interface LearningProgressService {

    LearningProgressResponse getLearningProgress(UUID candidateId);

    LearningProgressResponse createLearningProgress(UUID candidateId);

    LearningProgressResponse updateLearningProgress(UUID candidateId, LearningProgressUpdateRequest request);

    LearningProgressResponse getOrCreateLearningProgress(UUID candidateId);
}
