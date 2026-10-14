package com.devready.learning.quiz.entity;

import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.enums.QuizMode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "quiz_attempts")
@NoArgsConstructor
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    @Column(name = "candidate_id", nullable = false)
    private UUID candidateId;

    @Column(name = "quiz_id", nullable = false)
    private Long quizId;

    @Enumerated(EnumType.STRING)
    @Column(name = "mode", nullable = false, length = 20)
    private QuizMode mode = QuizMode.EXAM;

    @Column(name = "score")
    private Float score;

    @Column(name = "total_correct", nullable = false)
    private Integer totalCorrect = 0;

    @Column(name = "total_questions", nullable = false)
    private Integer totalQuestions = 0;

    @Column(name = "time_spent_seconds", nullable = false)
    private Integer durationSeconds = 0;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 50)
    private AttemptStatus status = AttemptStatus.IN_PROGRESS;

    @Column(name = "current_question_index", nullable = false)
    private Integer currentQuestionIndex = 0;

    @Column(name = "last_saved_at", nullable = false)
    private Instant lastSavedAt;

    public QuizAttempt(Long id, UUID candidateId, Long quizId, QuizMode mode, Float score,
                       Integer totalCorrect, Integer totalQuestions, Integer durationSeconds,
                       Instant startedAt, Instant submittedAt, AttemptStatus status,
                       Integer currentQuestionIndex, Instant lastSavedAt) {
        this.id = id;
        this.candidateId = candidateId;
        this.quizId = quizId;
        this.mode = mode != null ? mode : QuizMode.EXAM;
        this.score = score;
        this.totalCorrect = totalCorrect != null ? totalCorrect : 0;
        this.totalQuestions = totalQuestions != null ? totalQuestions : 0;
        this.durationSeconds = durationSeconds != null ? durationSeconds : 0;
        this.startedAt = startedAt != null ? startedAt : Instant.now();
        this.submittedAt = submittedAt;
        this.status = status != null ? status : AttemptStatus.IN_PROGRESS;
        this.currentQuestionIndex = currentQuestionIndex != null ? currentQuestionIndex : 0;
        this.lastSavedAt = lastSavedAt != null ? lastSavedAt : Instant.now();
    }

    public Integer getTimeSpentSeconds() {
        return durationSeconds;
    }

    public void setTimeSpentSeconds(Integer timeSpentSeconds) {
        this.durationSeconds = timeSpentSeconds != null ? timeSpentSeconds : 0;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (startedAt == null) {
            startedAt = now;
        }
        if (lastSavedAt == null) {
            lastSavedAt = now;
        }
        if (mode == null) {
            mode = QuizMode.EXAM;
        }
        if (status == null) {
            status = AttemptStatus.IN_PROGRESS;
        }
        if (totalCorrect == null) {
            totalCorrect = 0;
        }
        if (totalQuestions == null) {
            totalQuestions = 0;
        }
        if (durationSeconds == null) {
            durationSeconds = 0;
        }
        if (currentQuestionIndex == null) {
            currentQuestionIndex = 0;
        }
    }
}