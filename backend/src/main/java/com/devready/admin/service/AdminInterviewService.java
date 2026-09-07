package com.devready.admin.service;

import com.devready.admin.dto.response.AdminInterviewDetailResponse;
import com.devready.admin.dto.response.AdminInterviewSessionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminInterviewService {

    Page<AdminInterviewSessionResponse> getInterviewSessions(String search, String status, String position, Pageable pageable);

    AdminInterviewDetailResponse getSessionDetail(UUID id);

    void deleteSession(UUID id);
}
