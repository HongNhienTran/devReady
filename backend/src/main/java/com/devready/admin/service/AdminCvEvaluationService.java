package com.devready.admin.service;

import com.devready.admin.dto.response.AdminCvEvaluationDetailResponse;
import com.devready.admin.dto.response.AdminCvEvaluationResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminCvEvaluationService {

    Page<AdminCvEvaluationResponse> getCvEvaluations(String search, String position, String level, Pageable pageable);

    AdminCvEvaluationDetailResponse getCvEvaluationDetail(UUID id);

    void deleteCvEvaluation(UUID id);
}
