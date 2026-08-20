package com.devready.candidate.entity;

import com.devready.common.enums.Career;
import com.devready.common.enums.Position;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "candidates")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Candidate {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "phone")
    private String phone;

    @Column(name = "avatar")
    private String avatar;

    @Enumerated(EnumType.STRING)
    @Column(name = "career_goal")
    private Career careerGoal;

    @Enumerated(EnumType.STRING)
    @Column(name = "position_goal")
    private Position positionGoal;
}
