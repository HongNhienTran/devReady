package com.devready.ai.interview;

import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.devready.ai.interview.dto.QuestionGenerationContext;

import java.util.List;

/**
 * AI Engine phụ trách sinh câu hỏi phỏng vấn thích ứng (Adaptive Question Generation),
 * chấm điểm câu trả lời theo Barem (Rubric Evaluation) và tổng hợp Báo cáo STAR.
 */
public interface InterviewAiEngine {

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

    /**
     * Đánh giá câu trả lời của ứng viên cho từng câu hỏi, đưa ra điểm số, nhận xét, câu trả lời gợi ý
     * và phát hiện câu hỏi phụ đào sâu (Follow-up question).
     */
    default AnswerEvaluationResult evaluateAnswer(String position, String questionText, String answerText, boolean isFollowUp) {
        return evaluateAnswer(position, "FRESHER", questionText, answerText, isFollowUp, null, null, null);
    }

    /**
     * Đánh giá câu trả lời của ứng viên có đối chiếu với ĐÁP ÁN CHUẨN (Ground Truth) từ Ngân hàng câu hỏi.
     */
    AnswerEvaluationResult evaluateAnswer(String position, String level, String questionText, String answerText, boolean isFollowUp,
                                          String groundTruthSummary, String groundTruthDetail, String groundTruthCode);

    /**
     * Tổng hợp toàn bộ lịch sử trả lời và chỉ số tác phong (Focus/Attire) để sinh báo cáo STAR Report.
     */
    InterviewReportResult generateFinalReport(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore);
}
