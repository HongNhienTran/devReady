package com.devready.admin.service;

import com.devready.admin.dto.response.AdminLearnerDetailResponse;
import com.devready.admin.dto.response.AdminLearnerProgressResponse;
import com.devready.admin.dto.response.AdminLearningMonitorStatsResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminLearningMonitorService {
    AdminLearningMonitorStatsResponse getMonitorStats();

    Page<AdminLearnerProgressResponse> getLearners(String search, String streakFilter, String positionFilter, Pageable pageable);

    AdminLearnerDetailResponse getLearnerDetail(UUID candidateId);
}
