package com.devready.admin.service;

import com.devready.admin.dto.request.AdminSampleJdRequest;
import com.devready.admin.dto.response.AdminSampleJdResponse;

import java.util.List;
import java.util.UUID;

public interface AdminSampleJdService {

    List<AdminSampleJdResponse> getAllSampleJds(String search, String position, String level, Boolean isActive);

    AdminSampleJdResponse createSampleJd(AdminSampleJdRequest request);

    AdminSampleJdResponse updateSampleJd(UUID id, AdminSampleJdRequest request);

    AdminSampleJdResponse toggleActive(UUID id);

    void deleteSampleJd(UUID id);
}

