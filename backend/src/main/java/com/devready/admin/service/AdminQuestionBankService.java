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
            String targetLevel,
            String difficultyLevel,
            String category,
            String questionType,
            int page,
            int size
    );

    AdminQuestionBankResponse getQuestionById(UUID id);

    AdminQuestionBankResponse createQuestion(AdminQuestionBankRequest request);

    /** Kiểm tra file Excel import (không ghi CSDL): cấu trúc 10 cột, dữ liệu từng dòng, trùng trong file & CSDL. */
    AdminQuestionBankBatchImportResponse validateQuestionsBatch(AdminQuestionBankBatchImportRequest request);

    AdminQuestionBankBatchImportResponse importQuestionsBatch(AdminQuestionBankBatchImportRequest request);

    AdminQuestionBankResponse updateQuestion(UUID id, AdminQuestionBankRequest request);

    void deleteQuestion(UUID id);

    Map<String, Object> getQuestionBankStats();
}
