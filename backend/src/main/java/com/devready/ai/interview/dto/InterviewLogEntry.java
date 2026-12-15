package com.devready.ai.interview.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewLogEntry {
    /** Nội dung lưu cho câu ứng viên bấm "Bỏ qua" (không trả lời). */
    public static final String SKIPPED_ANSWER_TEXT = "[Không trả lời]";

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
