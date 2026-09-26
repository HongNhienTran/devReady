package com.devready.candidate.service.impl;

import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.entity.CandidateProfile;
import com.devready.candidate.repository.CandidateProfileRepository;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.candidate.service.CandidateService;
import com.devready.common.enums.Position;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.candidate.repository.CandidateReadinessRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final CandidateRepository candidateRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateReadinessRepository candidateReadinessRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfile(UUID candidateId) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseGet(() -> candidateRepository.save(Candidate.builder().id(candidateId).build()));

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        return mapToResponse(user, candidate, profile);
    }

    @Override
    @Transactional
    public CandidateProfileResponse updateProfile(UUID candidateId, UpdateProfileRequest request) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
            userRepository.save(user);
        }

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseGet(() -> Candidate.builder().id(candidateId).build());

        if (request.getPhone() != null) candidate.setPhone(request.getPhone());
        if (request.getAvatar() != null) candidate.setAvatar(request.getAvatar());
        Candidate savedCandidate = candidateRepository.save(candidate);

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        if (request.getAddress() != null) profile.setAddress(request.getAddress());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getExperience() != null) profile.setExperience(request.getExperience());
        CandidateProfile savedProfile = candidateProfileRepository.save(profile);

        log.info("Updated candidate profile for ID: {}", candidateId);
        return mapToResponse(user, savedCandidate, savedProfile);
    }

    @Override
    @Transactional
    public CandidateProfileResponse setCareerGoals(UUID candidateId, SetCareerGoalRequest request) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseGet(() -> Candidate.builder().id(candidateId).build());

        candidate.setPositionGoal(request.getPositionGoal());
        Candidate savedCandidate = candidateRepository.save(candidate);

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        log.info("Set position goal for candidate ID: {}, Position: {}", candidateId, request.getPositionGoal());
        return mapToResponse(user, savedCandidate, profile);
    }

    @Override
    @Transactional(readOnly = true)
    public Integer calculateMatchScore(UUID candidateId, Position positionGoal) {
        if (candidateId == null || positionGoal == null) {
            return null;
        }

        String positionName = positionGoal.name();
        String positionPattern = "%" + positionName.replace("_", "%") + "%";

        // 1. Điểm CV gần nhất (S_CV)
        Float cvScore = candidateReadinessRepository.findLatestCvScoreByPosition(candidateId, positionPattern);
        if (cvScore == null) {
            cvScore = candidateReadinessRepository.findLatestCvScore(candidateId);
        }

        // 2. Điểm phỏng vấn trung bình (S_Interview)
        Double interviewScore = candidateReadinessRepository.findAverageInterviewScoreByPosition(candidateId, positionName);
        if (interviewScore == null) {
            interviewScore = candidateReadinessRepository.findAverageInterviewScore(candidateId);
        }

        // 3. Điểm học tập rèn luyện (S_Learning: Quiz + Flashcards)
        Double quizScore = candidateReadinessRepository.findAverageQuizScore(candidateId);
        Double flashcardMastery = candidateReadinessRepository.findFlashcardMasteryRate(candidateId);
        Double learningScore = null;
        if (quizScore != null && flashcardMastery != null) {
            learningScore = 0.6 * quizScore + 0.4 * flashcardMastery;
        } else if (quizScore != null) {
            learningScore = quizScore;
        } else if (flashcardMastery != null) {
            learningScore = flashcardMastery;
        }

        boolean hasCv = cvScore != null;
        boolean hasInterview = interviewScore != null;
        boolean hasLearning = learningScore != null;

        if (!hasCv && !hasInterview && !hasLearning) {
            return null;
        }

        double finalScore;

        if (hasCv && hasInterview && hasLearning) {
            // Đủ 3 nguồn: 35% CV + 45% Phỏng vấn + 20% Rèn luyện
            double raw = 0.35 * cvScore + 0.45 * interviewScore + 0.20 * learningScore;
            double realityGap = Math.abs(cvScore - interviewScore);
            double penalty = realityGap > 20.0 ? 0.3 * (realityGap - 20.0) : 0.0;
            finalScore = Math.max(10.0, raw - penalty);
        } else if (hasCv && hasInterview) {
            // 45% CV + 55% Phỏng vấn
            double raw = 0.45 * cvScore + 0.55 * interviewScore;
            double realityGap = Math.abs(cvScore - interviewScore);
            double penalty = realityGap > 20.0 ? 0.3 * (realityGap - 20.0) : 0.0;
            finalScore = Math.max(10.0, raw - penalty);
        } else if (hasCv && hasLearning) {
            // 70% CV + 30% Rèn luyện
            finalScore = 0.70 * cvScore + 0.30 * learningScore;
        } else if (hasInterview && hasLearning) {
            // 70% Phỏng vấn + 30% Rèn luyện
            finalScore = 0.70 * interviewScore + 0.30 * learningScore;
        } else if (hasCv) {
            finalScore = cvScore;
        } else if (hasInterview) {
            finalScore = interviewScore;
        } else {
            finalScore = learningScore;
        }

        return (int) Math.round(Math.min(100.0, Math.max(0.0, finalScore)));
    }

    private CandidateProfileResponse mapToResponse(User user, Candidate candidate, CandidateProfile profile) {
        String avatar = (candidate != null && candidate.getAvatar() != null && !candidate.getAvatar().isBlank())
                ? candidate.getAvatar()
                : "/devie.svg";

        Position positionGoal = candidate != null ? candidate.getPositionGoal() : null;
        Integer matchScore = calculateMatchScore(user.getId(), positionGoal);

        return CandidateProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(candidate != null ? candidate.getPhone() : null)
                .avatar(avatar)
                .positionGoal(positionGoal)
                .matchScore(matchScore)
                .address(profile != null ? profile.getAddress() : null)
                .bio(profile != null ? profile.getBio() : null)
                .education(profile != null ? profile.getEducation() : null)
                .experience(profile != null ? profile.getExperience() : null)
                .build();
    }
}
