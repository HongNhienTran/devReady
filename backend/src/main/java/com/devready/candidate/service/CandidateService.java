package com.devready.candidate.service;

import com.devready.candidate.dto.request.GenerateRoadmapRequest;
import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.dto.response.CandidateReadinessResponse;
import com.devready.candidate.dto.response.CandidateRoadmapResponse;
import com.devready.common.enums.Position;

import java.util.UUID;

public interface CandidateService {

    CandidateProfileResponse getProfile(UUID candidateId);

    CandidateProfileResponse updateProfile(UUID candidateId, UpdateProfileRequest request);

    CandidateProfileResponse setCareerGoals(UUID candidateId, SetCareerGoalRequest request);

    CandidateReadinessResponse getReadinessOverview(UUID candidateId, Position requestedPosition);

    CandidateRoadmapResponse generateRoadmap(UUID candidateId, GenerateRoadmapRequest request);
}
