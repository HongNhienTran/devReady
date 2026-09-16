package com.devready.interview.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "interview_question_bank")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewQuestionBank {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "external_id", length = 255, nullable = false, unique = true)
    private String externalId;

    @Column(name = "question_number")
    private Integer questionNumber;

    @Column(name = "question", columnDefinition = "TEXT", nullable = false)
    private String question;

    @Column(name = "answer_detail", columnDefinition = "TEXT")
    private String answerDetail;

    @Column(name = "code_examples", columnDefinition = "TEXT")
    private String codeExamples;

    @Column(name = "category", length = 100, nullable = false)
    private String category;

    @Column(name = "tags", columnDefinition = "TEXT")
    private String tags;

    @Column(name = "target_positions", length = 255)
    @Builder.Default
    private String targetPositions = "FRONTEND_DEVELOPER,FULLSTACK_DEVELOPER";

    @Column(name = "target_level", length = 50)
    private String targetLevel;

    @Column(name = "question_type", length = 50)
    private String questionType;

    @Column(name = "source", columnDefinition = "TEXT")
    private String source;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
