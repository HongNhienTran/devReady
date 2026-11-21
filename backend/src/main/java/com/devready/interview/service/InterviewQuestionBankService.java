package com.devready.interview.service;

import com.devready.common.enums.InterviewModule;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public interface InterviewQuestionBankService {

    /**
     * Tự động quét và nạp toàn bộ các file JSON trong thư mục data/interview_questions
     * @return số lượng câu hỏi đã nạp/cập nhật thành công
     */
    int seedQuestionsFromResources();

    /**
     * Parse chuỗi JSON và lưu/cập nhật các câu hỏi vào CSDL
     */
    int importQuestionsFromJson(String jsonContent);

    /**
     * Tìm các câu hỏi phù hợp với vị trí, cấp bậc và từ khóa kỹ năng
     */
    List<InterviewQuestionBank> findQuestionsForSession(String position, String level, String topic, String cvSkills, int limit);

    /**
     * Xây dựng Bản đồ phỏng vấn thích ứng thông minh (CV-Driven Interview Blueprint)
     */
    InterviewBlueprintDto buildInterviewBlueprint(String position, String level, String topic, String cvSkills, String cvExperience, String cvMissingSkills);

    /**
     * Tìm câu hỏi thay thế theo level (CƠ BẢN hoặc TRUNG BÌNH) từ Ngân hàng câu hỏi
     */
    InterviewQuestionBank findReplacementQuestion(String position, String targetLevel, String category, String keyword, Set<String> excludedQuestions);

    /**
     * Phân loại câu hỏi trong Ngân hàng vào một trong 8 Module phỏng vấn
     */
    InterviewModule classifyQuestionModule(InterviewQuestionBank question);

    /**
     * Tìm kiếm và phân nhóm câu hỏi theo từng module phù hợp từ Question Bank
     */
    Map<InterviewModule, List<InterviewQuestionBank>> findQuestionsByModules(
            String position,
            String level,
            String topic,
            String cvSkills,
            Set<InterviewModule> enabledModules
    );

    /**
     * Truy xuất Barem đáp án chuẩn gần nghĩa nhất từ Ngân hàng câu hỏi bằng Hybrid RAG (TF-IDF Cosine + Keyword Overlap)
     */
    default Optional<InterviewQuestionBank> retrieveBestGroundTruthByRag(String position, String questionText) {
        return Optional.empty();
    }
}
