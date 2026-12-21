package com.devready.interview.service;

import com.devready.interview.dto.request.FinishInterviewRequest;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.response.InterviewAnswerResponse;
import com.devready.interview.dto.response.InterviewProgressionResponse;
import com.devready.interview.dto.response.InterviewQuestionHintResponse;
import com.devready.interview.dto.response.InterviewReportResponse;
import com.devready.interview.dto.response.InterviewRoadmapResponse;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.dto.response.InterviewStarRewriteResponse;
import com.devready.interview.dto.response.QuickDrillConfigResponse;

import java.util.List;
import java.util.UUID;

/**
 * Service quản lý toàn bộ vòng đời phiên phỏng vấn giả lập AI Devie.
 */
public interface InterviewService {

    /**
     * Khởi tạo phiên phỏng vấn mới, tải kỹ năng từ CV (nếu có) và sinh bộ câu hỏi ban đầu.
     */
    InterviewSessionResponse startInterview(UUID candidateId, StartInterviewRequest request);

    /**
     * Phỏng vấn lại một phiên cũ: tạo phiên mới với đúng bộ câu hỏi chính của phiên gốc,
     * không chép câu trả lời và không nâng/hạ độ khó trong lúc làm.
     */
    InterviewSessionResponse replayInterviewSession(UUID candidateId, UUID sourceSessionId);

    /**
     * Lấy thông tin chi tiết phiên phỏng vấn, trạng thái FSM hiện tại và danh sách câu hỏi.
     */
    InterviewSessionResponse getInterviewSession(UUID candidateId, UUID sessionId);

    /**
     * Nộp câu trả lời của ứng viên, lưu vào DB và kích hoạt đánh giá AI bất đồng bộ.
     */
    InterviewAnswerResponse submitAnswer(UUID candidateId, UUID sessionId, SubmitAnswerRequest request);

    /**
     * Kết thúc phiên phỏng vấn, nộp chỉ số Proctoring (Focus/Attire) và tạo báo cáo chuẩn STAR.
     */
    InterviewReportResponse finishInterview(UUID candidateId, UUID sessionId, FinishInterviewRequest request);

    /**
     * Hủy phiên phỏng vấn đang dở: chuyển sang CANCELLED, không chấm điểm, không tạo báo cáo và đóng SSE.
     * Gọi lại với phiên đã hủy là idempotent; phiên đã hoàn thành thì báo lỗi.
     */
    void cancelInterview(UUID candidateId, UUID sessionId);

    /**
     * Lấy báo cáo chi tiết Scorecard, biểu đồ năng lực và lộ trình khắc phục kỹ năng.
     */
    InterviewReportResponse getInterviewReport(UUID candidateId, UUID sessionId);

    /**
     * Lấy lịch sử tất cả các phiên phỏng vấn của ứng viên hiện tại.
     */
    List<InterviewSessionResponse> getCandidateInterviewHistory(UUID candidateId);

    /**
     * Lấy dữ liệu phân tích sự phát triển qua các lần phỏng vấn lọc theo vị trí đã chọn.
     */
    InterviewProgressionResponse getProgressionAnalytics(UUID candidateId, String position);

    InterviewQuestionHintResponse generateQuestionHint(UUID candidateId, UUID sessionId, UUID questionId);

    InterviewStarRewriteResponse rewriteAnswerWithStar(UUID candidateId, UUID sessionId, UUID questionId);

    InterviewRoadmapResponse generateInterviewRoadmap(UUID candidateId, UUID sessionId);

    QuickDrillConfigResponse getQuickDrillConfig(UUID candidateId);
}
