package com.devready.interview.entity;

import com.devready.interview.enums.HireRecommendation;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "interview_reports")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false, unique = true)
    private InterviewSession session;

    @Column(name = "overall_score", nullable = false)
    private Float overallScore;

    @Column(name = "technical_score", nullable = false)
    private Float technicalScore;

    @Column(name = "problem_solving_score", nullable = false)
    private Float problemSolvingScore;

    @Column(name = "communication_score", nullable = false)
    private Float communicationScore;

    @Column(name = "confidence_score", nullable = false)
    private Float confidenceScore;

    @Column(name = "focus_score")
    @Builder.Default
    private Float focusScore = 100.0f;

    @Column(name = "attire_score")
    @Builder.Default
    private Float attireScore = 100.0f;

    @Column(name = "cv_score")
    private Float cvScore;

    @Column(name = "cv_match_details", columnDefinition = "TEXT")
    private String cvMatchDetails;

    @Enumerated(EnumType.STRING)
    @Column(name = "recommendation", length = 50, nullable = false)
    @Builder.Default
    private HireRecommendation recommendation = HireRecommendation.HIRE;

    @Column(name = "strengths", columnDefinition = "TEXT")
    private String strengths;

    @Column(name = "weaknesses", columnDefinition = "TEXT")
    private String weaknesses;

    @Column(name = "overall_summary", columnDefinition = "TEXT")
    private String overallSummary;

    @Column(name = "star_breakdown", columnDefinition = "TEXT")
    private String starBreakdown;

    @Column(name = "action_plan", columnDefinition = "TEXT")
    private String actionPlan;

    @Column(name = "recommended_resources", columnDefinition = "TEXT")
    private String recommendedResources;

    @Column(name = "unassessed_competencies", columnDefinition = "TEXT")
    private String unassessedCompetencies;

    @CreationTimestamp
    @Column(name = "evaluated_at", nullable = false, updatable = false)
    private Instant evaluatedAt;
}
