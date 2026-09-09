package com.devready.learning.quiz.entity;

import com.devready.learning.enums.AttemptStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Getter
@Entity
@Table(name = "quiz_attempts")
@NoArgsConstructor
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "candidate_id", nullable = false)
    private UUID candidateId;

    @Column(name = "quiz_id", nullable = false)
    private UUID quizId;

    @Column(name = "score")
    private Float score;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 50)
    private AttemptStatus status;

    @Column(name = "current_question_index", nullable = false)
    private Integer currentQuestionIndex;

    @Column(name = "last_saved_at")
    private Instant lastSavedAt;

    public QuizAttempt(UUID id, UUID candidateId, UUID quizId, Float score, Instant startedAt,
                       Instant submittedAt, AttemptStatus status, Integer currentQuestionIndex,
                       Instant lastSavedAt) {
        this.id = id;
        this.candidateId = require(candidateId, "Candidate không tồn tại");
        this.quizId = require(quizId, "Quiz không tồn tại");
        setScore(score);
        setStartedAt(startedAt);
        setSubmittedAt(submittedAt);
        setStatus(status);
        setCurrentQuestionIndex(currentQuestionIndex);
        setLastSavedAt(lastSavedAt);
    }

    public void setScore(Float score) {
        if (score != null && (score < 0 || score > 100)) {
            throw new IllegalArgumentException("Điểm quiz không hợp lệ");
        }
        this.score = score;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = require(startedAt, "Thời điểm bắt đầu không được null");
        validateSubmittedAt();
    }

    public void setSubmittedAt(Instant submittedAt) {
        this.submittedAt = submittedAt;
        validateSubmittedAt();
    }

    public void setStatus(AttemptStatus status) {
        this.status = require(status, "Trạng thái bài làm không hợp lệ");
    }

    public void setCurrentQuestionIndex(Integer index) {
        if (index == null || index < 0) {
            throw new IllegalArgumentException("Vị trí câu hỏi không hợp lệ");
        }
        this.currentQuestionIndex = index;
    }

    public void setLastSavedAt(Instant lastSavedAt) {
        this.lastSavedAt = lastSavedAt;
    }

    private void validateSubmittedAt() {
        if (startedAt != null && submittedAt != null && submittedAt.isBefore(startedAt)) {
            throw new IllegalArgumentException("Thời gian nộp bài không hợp lệ");
        }
    }

    private static <T> T require(T value, String message) {
        if (value == null) {
            throw new IllegalArgumentException(message);
        }
        return value;
    }

    @Override
    public String toString() {
        return "QuizAttempt{" +
                "id=" + id +
                ", candidateId=" + candidateId +
                ", quizId=" + quizId +
                ", score=" + score +
                ", startedAt=" + startedAt +
                ", submittedAt=" + submittedAt +
                ", status=" + status +
                ", currentQuestionIndex=" + currentQuestionIndex +
                ", lastSavedAt=" + lastSavedAt +
                '}';
    }
}