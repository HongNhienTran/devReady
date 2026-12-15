package com.devready.learning.quiz.dto.request;

import com.devready.common.enums.Position;
import com.devready.learning.quiz.enums.QuizAttemptFilter;
import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

/**
 * Tiêu chí lọc danh sách Quiz phía server.
 * candidateId = null nghĩa là không có người dùng đăng nhập: bỏ qua attemptStatus và không gắn trạng thái làm bài.
 */
@Getter
@Builder
public class QuizFilterRequest {
    private String search;
    private List<String> topics;
    private List<Position> targetPositions;
    private String level;
    @Builder.Default
    private QuizAttemptFilter attemptStatus = QuizAttemptFilter.ALL;
    private UUID candidateId;
}
