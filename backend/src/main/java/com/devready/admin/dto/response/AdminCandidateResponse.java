package com.devready.admin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCandidateResponse {

    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private String avatar;
    private String status;
    private String positionGoal;
    private String education;
    private String experience;
    private long totalInterviews;
    private long totalCvEvaluations;
    private Instant createdAt;
    private Instant reengagementSentAt;
}
