package com.devready.ai.interview.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewLogEntry {
    private Integer questionIndex;
    private String questionText;
    private String questionType;
    private String module;
    private Boolean isFollowUp;
    private String answerText;
    private Float score;
    private String feedback;
    private Integer durationSeconds;
}
