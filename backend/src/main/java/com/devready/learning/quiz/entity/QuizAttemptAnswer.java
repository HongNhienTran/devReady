package com.devready.learning.quiz.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "quiz_attempt_answers")
@NoArgsConstructor
public class QuizAttemptAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    @Column(name = "attempt_id", nullable = false)
    private Long attemptId;

    @Column(name = "question_id", nullable = false)
    private Long questionId;

    @Column(name = "selected_option_id")
    private Long selectedOptionId;

    @Column(name = "answered_at")
    private Instant answeredAt;

    @Column(name = "is_correct")
    private Boolean isCorrect;

    @Column(name = "is_marked_for_review", nullable = false)
    private Boolean isMarkedForReview = false;

    public QuizAttemptAnswer(Long id, Long attemptId, Long questionId, Long selectedOptionId,
                             Instant answeredAt, Boolean isCorrect) {
        this.id = id;
        this.attemptId = attemptId;
        this.questionId = questionId;
        this.selectedOptionId = selectedOptionId;
        this.answeredAt = answeredAt != null ? answeredAt : Instant.now();
        this.isCorrect = isCorrect;
    }

    public QuizAttemptAnswer(Long id, Long attemptId, Long questionId, Long selectedOptionId,
                             Instant answeredAt, Boolean isCorrect, Boolean isMarkedForReview) {
        this(id, attemptId, questionId, selectedOptionId, answeredAt, isCorrect);
        this.isMarkedForReview = Boolean.TRUE.equals(isMarkedForReview);
    }
}
