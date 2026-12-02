package com.devready.interview.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewStarRewriteResponse {
    private String improvedAnswer;
    private String situation;
    private String task;
    private String action;
    private String result;
    private List<String> keyImprovements;
    private boolean fallback;
}
