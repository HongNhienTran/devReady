package com.devready.learning.quiz.dto.response;

import com.devready.common.enums.Position;
import com.devready.learning.quiz.enums.UserQuizStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizResponse {
    private Long id;
    private String title;
    private String topic;
    private String level;
    private Position targetPosition;
    private Integer durationMinutes;
    private Integer totalQuestions;
    private Integer passingScore;
    private Boolean isActive;
    private Instant createdAt;
    private Instant updatedAt;
    private List<QuizQuestionResponse> questions;

    /** Trạng thái làm bài của người dùng hiện tại; null nếu không có người dùng đăng nhập. */
    private UserQuizStatus userAttemptStatus;

    /** Điểm cao nhất (%) trong các lượt đã nộp của người dùng hiện tại; null nếu chưa nộp lượt nào. */
    private Float bestScore;
}
