package com.devready.learning.flashcard.service;

import com.devready.learning.flashcard.dto.request.FinishStudySessionRequest;
import com.devready.learning.flashcard.dto.request.StartStudySessionRequest;
import com.devready.learning.flashcard.dto.request.SubmitFlashcardRatingRequest;
import com.devready.learning.flashcard.dto.request.SaveStudyProgressRequest;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;
import com.devready.learning.flashcard.dto.response.FlashcardItemResponse;
import com.devready.learning.flashcard.dto.response.FlashcardSetResponse;
import com.devready.learning.flashcard.dto.response.StudySessionProgressResponse;
import com.devready.learning.flashcard.dto.response.StudySessionSummaryResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface FlashcardService {

    Page<FlashcardSetResponse> getFlashcardSets(UUID candidateId, List<String> technology, String level, List<String> position,
                                              String status, Pageable pageable);

    /** Như trên, thêm tìm kiếm theo từ khóa (tiêu đề hoặc chủ đề) phía server. */
    Page<FlashcardSetResponse> searchFlashcardSets(UUID candidateId, String search, List<String> technology, String level,
                                                   List<String> position, String status, Pageable pageable);

    FlashcardFilterOptionsResponse getFilterOptions();

    FlashcardSetResponse getFlashcardSetDetail(UUID candidateId, Long setId);

    FlashcardSetResponse startStudySession(UUID candidateId, StartStudySessionRequest request);

    FlashcardSetResponse rateCard(UUID candidateId, SubmitFlashcardRatingRequest request);

    void saveStudyProgress(UUID candidateId, SaveStudyProgressRequest request);

    StudySessionSummaryResponse finishStudySession(UUID candidateId, FinishStudySessionRequest request);

    StudySessionProgressResponse getStudyProgress(UUID candidateId, Long setId);

    List<FlashcardItemResponse> getCardsForAttempt(UUID candidateId, Long attemptId);
}
