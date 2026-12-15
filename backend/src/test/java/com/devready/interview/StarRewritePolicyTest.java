package com.devready.interview;

import com.devready.interview.dto.response.InterviewStarRewriteResponse;
import com.devready.interview.enums.QuestionType;
import com.devready.interview.service.StarRewritePolicy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class StarRewritePolicyTest {

    @Test
    @DisplayName("STAR chỉ áp dụng cho câu hành vi hoặc kinh nghiệm thực tế")
    void starOnlyForBehavioralOrExperience() {
        assertTrue(StarRewritePolicy.isStarApplicable(QuestionType.BEHAVIORAL, null, "Làm việc nhóm"));
        assertTrue(StarRewritePolicy.isStarApplicable(QuestionType.TECHNICAL, "PROJECT_EXPERIENCE", "Vai trò của bạn?"));
        assertTrue(StarRewritePolicy.isStarApplicable(QuestionType.SITUATIONAL, "DEBUGGING",
                "Hãy chia sẻ một tình huống bạn gặp lỗi khó."));
        assertFalse(StarRewritePolicy.isStarApplicable(QuestionType.TECHNICAL, "FUNDAMENTALS", "Index hoạt động thế nào?"));
        assertFalse(StarRewritePolicy.isStarApplicable(QuestionType.SITUATIONAL, "DEBUGGING",
                "Giả sử API bị chậm, bạn xử lý thế nào?"));
        assertFalse(StarRewritePolicy.isStarApplicable(QuestionType.WARM_UP, "LEARNING_OWNERSHIP",
                "Hãy chia sẻ về dự án của bạn."));
    }

    @Test
    @DisplayName("Câu trả lời trống, bỏ qua hoặc quá ngắn không được viết lại")
    void rejectsUnusableAnswer() {
        assertFalse(StarRewritePolicy.hasUsableAnswer(null));
        assertFalse(StarRewritePolicy.hasUsableAnswer("Tôi xin phép chuyển sang câu hỏi tiếp theo."));
        assertFalse(StarRewritePolicy.hasUsableAnswer("Em không biết"));
        assertTrue(StarRewritePolicy.hasUsableAnswer("Em đã thêm index cho bảng đơn hàng và đo lại truy vấn."));
    }

    @Test
    @DisplayName("Loại số liệu AI tự thêm, giữ số liệu ứng viên cung cấp")
    void removesInventedNumbers() {
        InterviewStarRewriteResponse res = InterviewStarRewriteResponse.builder()
                .improvedAnswer("Em thêm index cho bảng đơn hàng. Hệ thống phục vụ 10.000 người dùng.")
                .action("1. Em đọc log OAuth2.\n2. Em thêm index.")
                .result("Thời gian phản hồi còn 200ms. Hiệu năng tăng 40%.")
                .build();

        StarRewritePolicy.enforce(res, true, "Kể về một lần tối ưu", "Em thêm index, phản hồi còn 200ms.");

        assertEquals("Em thêm index cho bảng đơn hàng.", res.getImprovedAnswer());
        assertEquals("1. Em đọc log OAuth2.\n2. Em thêm index.", res.getAction());
        assertEquals("Thời gian phản hồi còn 200ms.", res.getResult());
        assertTrue(res.isRemovedUnverifiedNumbers());
    }

    @Test
    @DisplayName("Câu không thuộc nhóm STAR không có bốn phần S/T/A/R")
    void nonStarHasNoStarParts() {
        InterviewStarRewriteResponse res = InterviewStarRewriteResponse.builder()
                .improvedAnswer("HTTP 404 là không tìm thấy tài nguyên.").situation("x").action("y").build();

        StarRewritePolicy.enforce(res, false, "Mã lỗi là gì?", "Là không tìm thấy");

        assertNull(res.getSituation());
        assertNull(res.getAction());
        assertEquals("HTTP 404 là không tìm thấy tài nguyên.", res.getImprovedAnswer());
        assertNull(StarRewritePolicy.systemFallback(false).getAction());
        assertNull(StarRewritePolicy.systemFallback(true).getImprovedAnswer());
    }
}
