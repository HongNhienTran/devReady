package com.devready.learning.service;

import com.devready.learning.dto.request.FinishStudySessionRequest;
import com.devready.learning.dto.request.StartStudySessionRequest;
import com.devready.learning.dto.request.SubmitFlashcardRatingRequest;
import com.devready.learning.dto.request.SaveStudyProgressRequest;
import com.devready.learning.dto.response.FlashcardFilterOptionsResponse;
import com.devready.learning.dto.response.FlashcardItemResponse;
import com.devready.learning.dto.response.FlashcardSetResponse;
import com.devready.learning.dto.response.StudySessionProgressResponse;
import com.devready.learning.dto.response.StudySessionSummaryResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface FlashcardService {

    Page<FlashcardSetResponse> getFlashcardSets(UUID candidateId, List<String> technology, String level, List<String> position,
                                              String status, Pageable pageable);

    FlashcardFilterOptionsResponse getFilterOptions();

    FlashcardSetResponse getFlashcardSetDetail(UUID candidateId, UUID setId);

    FlashcardSetResponse startStudySession(UUID candidateId, StartStudySessionRequest request);

    FlashcardSetResponse rateCard(UUID candidateId, SubmitFlashcardRatingRequest request);

    void saveStudyProgress(UUID candidateId, SaveStudyProgressRequest request);

    StudySessionSummaryResponse finishStudySession(UUID candidateId, FinishStudySessionRequest request);

    StudySessionProgressResponse getStudyProgress(UUID candidateId, UUID setId);

    List<FlashcardItemResponse> getCardsForAttempt(UUID candidateId, Long attemptId);
}
