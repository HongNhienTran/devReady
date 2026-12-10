package com.devready.admin.service;

import com.devready.admin.dto.response.AdminAiInsightsResponse;
import com.devready.admin.dto.response.AdminAiQuestionDraftResponse;
import com.devready.admin.dto.response.AdminQuestionDuplicateResponse;

import java.util.List;

public interface AdminAiService {

    AdminAiInsightsResponse generateSystemInsights();

    List<AdminQuestionDuplicateResponse> checkDuplicateQuestions(String questionText);

    AdminAiQuestionDraftResponse generateQuestionDraft(String position, String targetLevel, String difficultyLevel,
            String questionType, String topicHint);
}
