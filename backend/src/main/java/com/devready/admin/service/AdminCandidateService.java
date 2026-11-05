package com.devready.admin.service;

import com.devready.admin.dto.request.SendReengageEmailRequest;
import com.devready.admin.dto.request.UpdateCandidateStatusRequest;
import com.devready.admin.dto.response.AdminCandidateDetailResponse;
import com.devready.admin.dto.response.AdminCandidateResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminCandidateService {

    Page<AdminCandidateResponse> getCandidates(String search, String status, String career, Pageable pageable);

    AdminCandidateDetailResponse getCandidateDetail(UUID id);

    AdminCandidateResponse updateCandidateStatus(UUID id, UpdateCandidateStatusRequest request);

    void deleteCandidate(UUID id);

    void sendReengageEmail(SendReengageEmailRequest request);
}
