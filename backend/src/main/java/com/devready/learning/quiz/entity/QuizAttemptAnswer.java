package com.devready.learning.quiz.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "quiz_attempt_answers")
@NoArgsConstructor
public class QuizAttemptAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "attempt_id", nullable = false)
    private UUID attemptId;

    @Column(name = "question_id", nullable = false)
    private UUID questionId;

    @Column(name = "selected_option_id", nullable = false)
    private UUID selectedOptionId;

    @Column(name = "answered_at")
    private Instant answeredAt;

    @Column(name = "is_correct", nullable = false)
    private Boolean isCorrect;

    public QuizAttemptAnswer(UUID id, UUID attemptId, UUID questionId, UUID selectedOptionId,
                             Instant answeredAt, Boolean isCorrect) {
        this.id = id;
        setAttemptId(attemptId);
        setQuestionId(questionId);
        setSelectedOptionId(selectedOptionId);
        setAnsweredAt(answeredAt);
        setIsCorrect(isCorrect);
    }

    public void setAttemptId(UUID attemptId) {
        if (attemptId == null) {
            throw new IllegalArgumentException("Bài làm không tồn tại");
        }
        this.attemptId = attemptId;
    }

    public void setQuestionId(UUID questionId) {
        if (questionId == null) {
            throw new IllegalArgumentException("Câu hỏi không tồn tại");
        }
        this.questionId = questionId;
    }

    public void setSelectedOptionId(UUID selectedOptionId) {
        if (selectedOptionId == null) {
            throw new IllegalArgumentException("Lựa chọn không thuộc câu hỏi");
        }
        this.selectedOptionId = selectedOptionId;
    }

    public void setAnsweredAt(Instant answeredAt) {
        this.answeredAt = answeredAt;
    }

    public void setIsCorrect(Boolean isCorrect) {
        if (isCorrect == null) {
            throw new IllegalArgumentException("Trạng thái đáp án không hợp lệ");
        }
        this.isCorrect = isCorrect;
    }

    @Override
    public String toString() {
        return "QuizAttemptAnswer{" +
                "id=" + id +
                ", attemptId=" + attemptId +
                ", questionId=" + questionId +
                ", selectedOptionId=" + selectedOptionId +
                ", answeredAt=" + answeredAt +
                ", isCorrect=" + isCorrect +
                '}';
    }
}