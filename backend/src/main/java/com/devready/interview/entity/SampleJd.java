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
@Table(name = "sample_jds")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SampleJd {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "title", length = 255, nullable = false)
    private String title;

    @Column(name = "position", length = 64, nullable = false)
    private String position;

    @Column(name = "level", length = 32, nullable = false)
    @Builder.Default
    private String level = "ALL";

    @Column(name = "core_skills", columnDefinition = "TEXT", nullable = false)
    private String coreSkills;

    @Column(name = "bonus_skills", columnDefinition = "TEXT")
    private String bonusSkills;

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

