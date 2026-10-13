package com.devready.ai.interview;

import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.QuestionGenerationContext;

import java.util.List;

/**
 * AI Service chuyên trách sinh bộ câu hỏi khởi tạo và câu hỏi phụ đào sâu (Follow-up questions).
 */
public interface InterviewQuestionGenerator {

    /**
     * Sinh danh sách câu hỏi phỏng vấn chuẩn hóa bám sát vị trí, cấp bậc và kỹ năng trích xuất từ CV.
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

    /**
     * Sinh bộ câu hỏi phỏng vấn bổ sung cho các module còn thiếu theo quota, thời lượng và competency.
     */
    GeneratedQuestionBatchResult generateMissingModuleQuestions(QuestionGenerationContext context);
}
