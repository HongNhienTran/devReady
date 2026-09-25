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
import com.devready.common.enums.Career;
import com.devready.common.enums.Position;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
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
        if (request.getCareerGoal() != null) {
            candidate.setCareerGoal(request.getCareerGoal());
        } else if (request.getPositionGoal() != null) {
            candidate.setCareerGoal(mapPositionToCareer(request.getPositionGoal()));
        }
        Candidate savedCandidate = candidateRepository.save(candidate);

        CandidateProfile profile = candidateProfileRepository.findById(candidateId)
                .orElseGet(() -> CandidateProfile.builder().candidateId(candidateId).build());

        log.info("Set career goals for candidate ID: {}, Position: {}, Career: {}", candidateId, request.getPositionGoal(), candidate.getCareerGoal());
        return mapToResponse(user, savedCandidate, profile);
    }

    private Career mapPositionToCareer(Position position) {
        if (position == null) return null;
        return switch (position) {
            case BACKEND_DEVELOPER, FRONTEND_DEVELOPER, FULLSTACK_DEVELOPER, MOBILE_DEVELOPER, QA_AUTOMATION -> Career.SOFTWARE_ENGINEERING;
            case DATA_ENGINEER, AI_ENGINEER -> Career.DATA_AI;
            case DEVOPS_ENGINEER -> Career.CLOUD_DEVOPS;
        };
    }

    private CandidateProfileResponse mapToResponse(User user, Candidate candidate, CandidateProfile profile) {
        String avatar = (candidate != null && candidate.getAvatar() != null && !candidate.getAvatar().isBlank())
                ? candidate.getAvatar()
                : "/devie.svg";

        return CandidateProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(candidate != null ? candidate.getPhone() : null)
                .avatar(avatar)
                .careerGoal(candidate != null ? candidate.getCareerGoal() : null)
                .positionGoal(candidate != null ? candidate.getPositionGoal() : null)
                .address(profile != null ? profile.getAddress() : null)
                .bio(profile != null ? profile.getBio() : null)
                .education(profile != null ? profile.getEducation() : null)
                .experience(profile != null ? profile.getExperience() : null)
                .build();
    }
}
