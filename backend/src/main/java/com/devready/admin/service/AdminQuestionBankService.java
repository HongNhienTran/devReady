package com.devready.admin.service;

import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.dto.response.AdminQuestionBankResponse;
import com.devready.admin.dto.response.AdminQuestionBankSummaryResponse;
import org.springframework.data.domain.Page;

import java.util.Map;
import java.util.UUID;

public interface AdminQuestionBankService {

    Page<AdminQuestionBankSummaryResponse> getQuestions(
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

    AdminQuestionBankBatchImportResponse importQuestionsBatch(AdminQuestionBankBatchImportRequest request);

    AdminQuestionBankResponse updateQuestion(UUID id, AdminQuestionBankRequest request);

    void deleteQuestion(UUID id);

    Map<String, Object> getQuestionBankStats();
}
