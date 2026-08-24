package com.devready.resume.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "cv_analyses")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_id", nullable = false)
    private Cv cv;

    @Column(name = "score")
    private Float score;

    @Column(name = "format_score")
    private Float formatScore;

    @Column(name = "skills_score")
    private Float skillsScore;

    @Column(name = "experience_score")
    private Float experienceScore;

    @Column(name = "impact_score")
    private Float impactScore;

    @Column(name = "target_position", length = 100)
    private String targetPosition;

    @Column(name = "target_level", length = 50)
    private String targetLevel;

    @Column(name = "target_tech_stack", columnDefinition = "TEXT")
    private String targetTechStack;

    @Column(name = "strengths", columnDefinition = "TEXT")
    private String strengths;

    @Column(name = "weaknesses", columnDefinition = "TEXT")
    private String weaknesses;

    @Column(name = "suggestions", columnDefinition = "TEXT")
    private String suggestions;

    @CreationTimestamp
    @Column(name = "analyzed_at", nullable = false, updatable = false)
    private Instant analyzedAt;
}
