package com.devready.interview.entity;

import com.devready.interview.enums.InterviewMode;
import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.enums.InterviewType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "interview_sessions")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "candidate_id", nullable = false)
    private UUID candidateId;

    @Column(name = "cv_id")
    private UUID cvId;

    @Enumerated(EnumType.STRING)
    @Column(name = "mode", length = 30, nullable = false)
    @Builder.Default
    private InterviewMode mode = InterviewMode.VIDEO_CALL;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", length = 50, nullable = false)
    @Builder.Default
    private InterviewType type = InterviewType.FULL;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50, nullable = false)
    @Builder.Default
    private InterviewStatus status = InterviewStatus.INITIALIZED;

    @Column(name = "position", length = 100, nullable = false)
    private String position;

    @Column(name = "level", length = 50, nullable = false)
    private String level;

    @Column(name = "topic", length = 255)
    private String topic;

    @Column(name = "duration_minutes")
    @Builder.Default
    private Integer durationMinutes = 30;

    @Column(name = "active_modules", columnDefinition = "TEXT")
    private String activeModules;

    @Column(name = "unassessed_competencies", columnDefinition = "TEXT")
    private String unassessedCompetencies;

    @Enumerated(EnumType.STRING)
    @Column(name = "current_stage", length = 50)
    @Builder.Default
    private InterviewStage currentStage = InterviewStage.GREETING;

    @Column(name = "current_question_index")
    @Builder.Default
    private Integer currentQuestionIndex = 0;

    /** Phiên phỏng vấn lại dùng đúng bộ câu hỏi của phiên gốc: không nâng/hạ độ khó. */
    @Column(name = "is_fixed_questions", nullable = false)
    @Builder.Default
    private boolean fixedQuestions = false;

    /** Phiên gốc mà phiên này được phỏng vấn lại từ đó (null nếu không phải phiên phỏng vấn lại). */
    @Column(name = "source_session_id")
    private UUID sourceSessionId;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "ended_at")
    private Instant endedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<InterviewQuestion> questions = new ArrayList<>();
}
