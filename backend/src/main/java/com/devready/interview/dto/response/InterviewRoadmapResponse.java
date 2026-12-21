package com.devready.interview.dto.response;

import com.devready.candidate.dto.response.CandidateRoadmapResponse;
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
public class InterviewRoadmapResponse {

    private UUID sessionId;
    private String position;
    private String level;
    private Integer overallScore;
    private Integer estimatedWeeks;
    private String summary;
    private List<String> prioritySkills;
    private List<CandidateRoadmapResponse.RoadmapPhase> phases;
}
