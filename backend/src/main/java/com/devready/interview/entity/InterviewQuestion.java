package com.devready.interview.entity;

import com.devready.common.enums.DifficultyLevel;
import com.devready.interview.enums.QuestionType;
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
@Table(name = "interview_questions")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private InterviewSession session;

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "question_type", length = 50, nullable = false)
    private QuestionType questionType;

    @Column(name = "category", length = 100)
    private String category;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;

    @Column(name = "is_follow_up", nullable = false)
    @Builder.Default
    private Boolean isFollowUp = false;

    /**
     * Đánh dấu câu hỏi dự phòng (pre-fetched) cấp độ Trung bình.
     * Được load sẵn khi bắt đầu phỏng vấn, dùng để swap ngay khi ứng viên đạt >= 85đ.
     * Câu reserve KHÔNG hiển thị với ứng viên cho đến khi được activate.
     */
    @Column(name = "is_reserve", nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
    @Builder.Default
    private Boolean isReserve = false;

    @Column(name = "parent_question_id")
    private UUID parentQuestionId;

    @Column(name = "expected_keywords", columnDefinition = "TEXT")
    private String expectedKeywords;

    @Column(name = "sample_answer", columnDefinition = "TEXT")
    private String sampleAnswer;

    /**
     * Độ khó thực tế của câu hỏi (nguồn dữ liệu chính cho nâng/hạ độ khó thích ứng).
     * Không suy ra độ khó từ hậu tố trong category.
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "difficulty_level", length = 20)
    private DifficultyLevel difficultyLevel;

    @Column(name = "module", length = 50)
    private String module;

    @Column(name = "competency", columnDefinition = "TEXT")
    private String competency;

    @Column(name = "estimated_duration_minutes")
    private Double estimatedDurationMinutes;

    @Column(name = "rubric", columnDefinition = "TEXT")
    private String rubric;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<InterviewAnswer> answers = new ArrayList<>();
}
