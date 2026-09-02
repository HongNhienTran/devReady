package com.devready.learning.streak.service.impl;

import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.streak.dto.request.LearningProgressUpdateRequest;
import com.devready.learning.streak.dto.response.LearningProgressResponse;
import com.devready.learning.streak.entity.LearningProgress;
import com.devready.learning.streak.repository.LearningProgressRepository;
import com.devready.learning.streak.service.LearningProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LearningProgressServiceImpl implements LearningProgressService {

    private final LearningProgressRepository learningProgressRepository;
    private final CandidateRepository candidateRepository;

    @Override
    @Transactional(readOnly = true)
    public LearningProgressResponse getLearningProgress(UUID candidateId) {
        return toResponse(findProgress(candidateId));
    }

    @Override
    @Transactional
    public LearningProgressResponse createLearningProgress(UUID candidateId) {
        ensureCandidateExists(candidateId);
        if (learningProgressRepository.existsById(candidateId)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Tiến độ học tập đã tồn tại cho ứng viên này");
        }

        LearningProgress progress = LearningProgress.builder()
                .candidateId(candidateId)
            .updatedAt(LocalDateTime.now())
                .build();
        return toResponse(learningProgressRepository.save(progress));
    }

    @Override
    @Transactional
    public LearningProgressResponse updateLearningProgress(UUID candidateId, LearningProgressUpdateRequest request) {
        ensureCandidateExists(candidateId);
        validateNonNegative(request);
        LearningProgress progress = learningProgressRepository.findById(candidateId)
            .orElseGet(() -> LearningProgress.builder()
                .candidateId(candidateId)
                .updatedAt(LocalDateTime.now())
                .build());

        if (request.getStreak() != null) progress.setStreak(request.getStreak());
        if (request.getTotalFlashcards() != null) progress.setTotalFlashcards(request.getTotalFlashcards());
        if (request.getTotalQuizzes() != null) progress.setTotalQuizzes(request.getTotalQuizzes());
        if (request.getTotalInterviews() != null) progress.setTotalInterviews(request.getTotalInterviews());
        progress.setUpdatedAt(LocalDateTime.now());

        return toResponse(learningProgressRepository.save(progress));
    }

    @Override
    @Transactional
    public LearningProgressResponse getOrCreateLearningProgress(UUID candidateId) {
        ensureCandidateExists(candidateId);
        return learningProgressRepository.findById(candidateId)
                .map(this::toResponse)
                .orElseGet(() -> createLearningProgress(candidateId));
    }

    private LearningProgress findProgress(UUID candidateId) {
        return learningProgressRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy tiến độ học tập"));
    }

    private void ensureCandidateExists(UUID candidateId) {
        if (!candidateRepository.existsById(candidateId)) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy ứng viên");
        }
    }

    private void validateNonNegative(LearningProgressUpdateRequest request) {
        if ((request.getStreak() != null && request.getStreak() < 0)
                || (request.getTotalFlashcards() != null && request.getTotalFlashcards() < 0)
                || (request.getTotalQuizzes() != null && request.getTotalQuizzes() < 0)
                || (request.getTotalInterviews() != null && request.getTotalInterviews() < 0)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Các chỉ số tiến độ không được âm");
        }
    }

    private LearningProgressResponse toResponse(LearningProgress progress) {
        return LearningProgressResponse.fromEntity(progress);
    }
}
