package com.devready.admin.service;

import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankResponse;
import org.springframework.data.domain.Page;

import java.util.Map;
import java.util.UUID;

public interface AdminQuestionBankService {

    Page<AdminQuestionBankResponse> getQuestions(
            String search,
            String position,
            String level,
            String category,
            String questionType,
            int page,
            int size
    );

    AdminQuestionBankResponse getQuestionById(UUID id);

    AdminQuestionBankResponse createQuestion(AdminQuestionBankRequest request);

    AdminQuestionBankResponse updateQuestion(UUID id, AdminQuestionBankRequest request);

    void deleteQuestion(UUID id);

    Map<String, Object> getQuestionBankStats();
}

