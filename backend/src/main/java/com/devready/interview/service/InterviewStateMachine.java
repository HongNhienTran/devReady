package com.devready.interview.service;

import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.QuestionType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class InterviewStateMachine {

    /**
     * Xác định giai đoạn trực tiếp theo loại câu hỏi của câu kế tiếp trong phiên phỏng vấn.
     */
    public InterviewStage determineStageByQuestionType(QuestionType questionType) {
        if (questionType == null) return InterviewStage.TECHNICAL_CORE;
        return switch (questionType) {
            case GREETING -> InterviewStage.GREETING;
            case WARM_UP -> InterviewStage.WARM_UP;
            case TECHNICAL -> InterviewStage.TECHNICAL_CORE;
            case FOLLOW_UP -> InterviewStage.FOLLOW_UP_DEEP_DIVE;
            case SITUATIONAL -> InterviewStage.SYSTEM_SCENARIO;
            case BEHAVIORAL -> InterviewStage.BEHAVIORAL_STAR;
            case WRAP_UP -> InterviewStage.WRAP_UP;
        };
    }

    /**
     * Xác định giai đoạn tiếp theo của phiên phỏng vấn dựa trên trạng thái hiện tại,
     * chỉ số câu hỏi và cờ hỏi xoáy (hasFollowUp).
     */
    public InterviewStage determineNextStage(InterviewStage currentStage,
                                             int currentQuestionIndex,
                                             int totalQuestions,
                                             boolean hasFollowUp) {
        if (currentStage == null) {
            return InterviewStage.GREETING;
        }

        // Nếu có câu hỏi phụ đào sâu (Follow-up) và chưa ở giai đoạn Follow-up
        if (hasFollowUp && currentStage != InterviewStage.FOLLOW_UP_DEEP_DIVE) {
            log.info(">>> [FSM] Kích hoạt chuyển pha sang FOLLOW_UP_DEEP_DIVE từ {}", currentStage);
            return InterviewStage.FOLLOW_UP_DEEP_DIVE;
        }

        // Chuyển pha tuần tự theo tiến trình 5 giai đoạn chính
        return switch (currentStage) {
            case GREETING -> InterviewStage.WARM_UP;
            case WARM_UP -> InterviewStage.TECHNICAL_CORE;
            case FOLLOW_UP_DEEP_DIVE -> {
                int technicalThreshold = totalQuestions <= 5 ? 3 : Math.min(6, Math.max(2, totalQuestions - 2));
                if (currentQuestionIndex < technicalThreshold) {
                    yield InterviewStage.TECHNICAL_CORE;
                } else if (currentQuestionIndex < totalQuestions - 1) {
                    yield InterviewStage.SYSTEM_SCENARIO;
                } else {
                    yield InterviewStage.BEHAVIORAL_STAR;
                }
            }
            case TECHNICAL_CORE -> {
                int technicalThreshold = totalQuestions <= 5 ? 2 : Math.min(6, Math.max(2, totalQuestions - 2));
                if (currentQuestionIndex >= technicalThreshold) {
                    yield InterviewStage.SYSTEM_SCENARIO;
                }
                yield InterviewStage.TECHNICAL_CORE;
            }
            case SYSTEM_SCENARIO -> InterviewStage.BEHAVIORAL_STAR;
            case BEHAVIORAL_STAR -> InterviewStage.WRAP_UP;
            case WRAP_UP -> InterviewStage.COMPLETED;
            case COMPLETED -> InterviewStage.COMPLETED;
        };
    }

    /**
     * Kiểm tra xem phiên phỏng vấn đã kết thúc hay chưa.
     */
    public boolean isSessionCompleted(InterviewStage stage) {
        return stage == InterviewStage.COMPLETED;
    }

    /**
     * Tính toán phần trăm tiến độ của buổi phỏng vấn (0 - 100%).
     */
    public int calculateProgressPercentage(InterviewStage stage, int currentQuestionIndex, int totalQuestions) {
        if (stage == null || stage == InterviewStage.GREETING) return 0;
        if (stage == InterviewStage.COMPLETED) return 100;
        if (stage == InterviewStage.WRAP_UP) return 95;

        if (totalQuestions <= 0) totalQuestions = 8;
        int safeIndex = Math.max(0, Math.min(currentQuestionIndex, totalQuestions));
        return Math.min(90, (int) Math.round(((double) safeIndex / totalQuestions) * 85.0 + 5.0));
    }

    /**
     * Trả về tiêu đề hiển thị thân thiện của 8 giai đoạn phỏng vấn độc lập trong FSM.
     */
    public String getStageTitle(InterviewStage stage) {
        if (stage == null) return "Khởi tạo";
        return switch (stage) {
            case GREETING -> "0. Chào hỏi & Làm quen (Greeting)";
            case WARM_UP -> "1. Khởi động & Giới thiệu bản thân (Warm-up)";
            case TECHNICAL_CORE -> "2. Phỏng vấn Kỹ thuật Nền tảng (Technical Core)";
            case FOLLOW_UP_DEEP_DIVE -> "3. Kỹ thuật Nâng cao & Đào sâu (Deep-Dive)";
            case SYSTEM_SCENARIO -> "4. Xử lý Tình huống & Sự cố (Situational)";
            case BEHAVIORAL_STAR -> "5. Kỹ năng Mềm & Hành vi (Behavioral STAR)";
            case WRAP_UP -> "Tổng kết phỏng vấn";
            case COMPLETED -> "Hoàn thành phỏng vấn";
        };
    }
}
