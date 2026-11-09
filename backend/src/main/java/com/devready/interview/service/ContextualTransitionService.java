package com.devready.interview.service;

import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.enums.InterviewStage;

/**
 * Service kiến tạo lời đệm chuyển tiếp ngữ cảnh tự nhiên (Contextual Conversational Bridge)
 * giúp AI Devie phản xạ tức thì (<100ms) như một người phỏng vấn thật,
 * đồng thời che giấu độ trễ xử lý ngầm của mô hình AI đánh giá.
 */
public interface ContextualTransitionService {

    /**
     * Sinh lời đệm chuyển ý tự nhiên dựa trên ngữ cảnh câu trả lời, giai đoạn FSM và câu hỏi kế tiếp.
     *
     * @param currentQuestion Câu hỏi vừa trả lời
     * @param nextQuestion    Câu hỏi tiếp theo (nếu có)
     * @param candidateAnswer Nội dung câu trả lời của ứng viên
     * @param currentStage    Giai đoạn phỏng vấn hiện tại
     * @param isCompleted     Cờ đánh dấu buổi phỏng vấn đã hoàn tất hết câu hỏi
     * @return Đoạn văn bản chuyển tiếp ngắn gọn, ấm áp, đậm tính đàm thoại (1-2 câu)
     */
    String generateTransition(InterviewQuestion currentQuestion,
                              InterviewQuestion nextQuestion,
                              String candidateAnswer,
                              InterviewStage currentStage,
                              boolean isCompleted);
}

