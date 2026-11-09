package com.devready.admin.dto.response;

import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminSampleJdResponse {

    private UUID id;
    private String title;
    private String position;
    private String level;
    private List<String> coreSkills;
    private List<String> bonusSkills;
    private String content;
    private Boolean isActive;
    private Instant createdAt;
    private Instant updatedAt;
}

