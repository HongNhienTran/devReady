package com.devready.candidate.service;

import com.devready.candidate.dto.request.SetCareerGoalRequest;
import com.devready.candidate.dto.request.UpdateProfileRequest;
import com.devready.candidate.dto.response.CandidateProfileResponse;
import com.devready.candidate.dto.response.MatchScoreBreakdownResponse;
import com.devready.common.enums.Position;

import java.util.UUID;

public interface CandidateService {

    CandidateProfileResponse getProfile(UUID candidateId);

    CandidateProfileResponse updateProfile(UUID candidateId, UpdateProfileRequest request);

    CandidateProfileResponse setCareerGoals(UUID candidateId, SetCareerGoalRequest request);

    Integer calculateMatchScore(UUID candidateId, Position positionGoal);

    MatchScoreBreakdownResponse calculateMatchScoreBreakdown(UUID candidateId, Position positionGoal);
}
