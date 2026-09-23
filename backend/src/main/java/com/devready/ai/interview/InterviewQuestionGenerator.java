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

    /**
     * Tự suy luận câu hỏi xử lý sự cố (SITUATIONAL) và câu hỏi làm việc nhóm/hành vi STAR (BEHAVIORAL)
     * bám sát đặc thù vị trí, cấp bậc, dự án thực tế và bộ kỹ năng chuyên môn của ứng viên.
     */
    List<GeneratedQuestionDto> generateScenarioAndBehavioralQuestions(
            String position,
            String level,
            List<String> techStacks,
            List<String> detectedProjects
    );
}
