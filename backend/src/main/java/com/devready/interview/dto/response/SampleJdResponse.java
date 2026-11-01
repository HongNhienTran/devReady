package com.devready.interview.dto.response;

import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SampleJdResponse {

    private UUID id;
    private String title;
    private String position;
    private String level;
    private List<String> coreSkills;
    private List<String> bonusSkills;
    private String content;
    private Instant updatedAt;
}

