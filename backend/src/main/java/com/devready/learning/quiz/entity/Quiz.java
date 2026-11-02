package com.devready.learning.quiz.entity;

import com.devready.common.enums.Position;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "quizzes")
@Builder
@NoArgsConstructor
@AllArgsConstructor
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
    private com.devready.common.enums.Position targetPosition;

    @Column(name = "duration_minutes", nullable = false)
    @Builder.Default
    private Integer durationMinutes = 15;

    @Column(name = "total_questions", nullable = false)
    @Builder.Default
    private Integer totalQuestions = 0;

    @Column(name = "passing_score", nullable = false)
    @Builder.Default
    private Integer passingScore = 70;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Quiz(Long id, String title, String topic, String level, com.devready.common.enums.Position targetPosition,
                Integer durationMinutes, Integer totalQuestions, Boolean isActive) {
        this.id = id;
        this.title = title;
        this.topic = topic;
        this.level = level;
        this.targetPosition = targetPosition;
        this.durationMinutes = durationMinutes != null ? durationMinutes : 15;
        this.totalQuestions = totalQuestions != null ? totalQuestions : 0;
        this.isActive = isActive != null ? isActive : true;
        this.passingScore = 70;
    }

    public Quiz(Long id, String title, String topic, String level, com.devready.common.enums.Position targetPosition,
                Integer durationMinutes, Integer totalQuestions, Boolean isActive, Integer passingScore) {
        this(id, title, topic, level, targetPosition, durationMinutes, totalQuestions, isActive);
        this.passingScore = passingScore != null ? passingScore : 70;
    }
}
