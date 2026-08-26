package com.devready.ai.interview;

import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;

import java.util.List;

/**
 * AI Service chuyên trách đánh giá câu trả lời từng câu (Real-time scoring & Follow-up detection)
 * và tổng kết toàn diện theo chuẩn STAR & Khuyến nghị tuyển dụng.
 */
public interface InterviewAnswerEvaluator {

    /**
     * Đánh giá câu trả lời của ứng viên cho từng câu hỏi, đưa ra điểm số, nhận xét, câu trả lời gợi ý
     * và phát hiện câu hỏi phụ đào sâu (Follow-up question).
     */
    AnswerEvaluationResult evaluateAnswer(String position, String questionText, String answerText, boolean isFollowUp);

    /**
     * Tổng hợp toàn bộ lịch sử trả lời và chỉ số tác phong (Focus/Attire) để sinh báo cáo STAR Report.
     */
    InterviewReportResult generateFinalReport(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore);
}
