package com.devready.learning.quiz.entity;

import com.devready.common.enums.Position;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "quizzes")
@NoArgsConstructor
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "topic")
    private String topic;

    @Column(name = "level", length = 50)
    private String level;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_position", length = 50)
    private Position targetPosition;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes;

    @Column(name = "total_questions", nullable = false)
    private Integer totalQuestions = 0;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Quiz(Long id, String title, String topic, String level, Position targetPosition,
                Integer durationMinutes, Integer totalQuestions, Boolean isActive) {
        this.id = id;
        this.title = title;
        this.topic = topic;
        this.level = level;
        this.targetPosition = targetPosition;
        this.durationMinutes = durationMinutes != null ? durationMinutes : 15;
        this.totalQuestions = totalQuestions != null ? totalQuestions : 0;
        this.isActive = isActive != null ? isActive : true;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = createdAt;
        }
        if (durationMinutes == null || durationMinutes <= 0) {
            durationMinutes = 15;
        }
        if (totalQuestions == null) {
            totalQuestions = 0;
        }
        if (isActive == null) {
            isActive = true;
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}