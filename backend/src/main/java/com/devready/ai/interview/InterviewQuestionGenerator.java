package com.devready.ai.interview;

import com.devready.ai.interview.dto.GeneratedQuestionDto;

import java.util.List;

/**
 * AI Service chuyên trách sinh bộ câu hỏi khởi tạo và câu hỏi phụ đào sâu (Follow-up questions).
 */
public interface InterviewQuestionGenerator {

    /**
     * Sinh danh sách 3-5 câu hỏi phỏng vấn chuẩn hóa bám sát vị trí, cấp bậc và kỹ năng trích xuất từ CV.
     */
    List<GeneratedQuestionDto> generateInitialQuestions(String position, String level, String topic, String cvSkills);
}
