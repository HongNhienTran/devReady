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

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;

    @Column(name = "matched_skills", columnDefinition = "TEXT")
    private String matchedSkills;

    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;

    @Column(name = "matched_soft_skills", columnDefinition = "TEXT")
    private String matchedSoftSkills;

    @Column(name = "missing_soft_skills", columnDefinition = "TEXT")
    private String missingSoftSkills;

    @Column(name = "suggested_job", length = 150)
    private String suggestedJob;

    @Column(name = "cosine_score")
    private Float cosineScore;

    @Column(name = "tech_match_percentage")
    private Float techMatchPercentage;

    @Column(name = "match_level", length = 20)
    private String matchLevel;

    @Column(name = "strengths", columnDefinition = "TEXT")
    private String strengths;

    @Column(name = "weaknesses", columnDefinition = "TEXT")
    private String weaknesses;

    @Column(name = "suggestions", columnDefinition = "TEXT")
    private String suggestions;

    @Column(name = "bullet_point_rewrites", columnDefinition = "TEXT")
    private String bulletPointRewrites;

    @Column(name = "suggested_questions", columnDefinition = "TEXT")
    private String suggestedQuestions;

    @CreationTimestamp
    @Column(name = "analyzed_at", nullable = false, updatable = false)
    private Instant analyzedAt;
}
