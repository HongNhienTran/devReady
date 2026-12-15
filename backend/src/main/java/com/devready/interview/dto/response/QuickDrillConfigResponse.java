package com.devready.interview.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuickDrillConfigResponse {
    private String position;
    private String level;
    private UUID cvId;
    private List<String> focusAreas;
    private String synthesizedJd;
}
