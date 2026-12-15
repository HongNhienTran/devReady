package com.devready.interview.dto.response;

import com.devready.interview.enums.QuestionType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Thông tin chi tiết câu hỏi phỏng vấn")
public class InterviewQuestionResponse {

    @Schema(description = "ID câu hỏi")
    private UUID id;

    @Schema(description = "ID phiên phỏng vấn")
    private UUID sessionId;

    @Schema(description = "Nội dung câu hỏi phỏng vấn")
    private String content;

    @Schema(description = "Loại câu hỏi (WARM_UP, TECHNICAL, SITUATIONAL, BEHAVIORAL, FOLLOW_UP)")
    private QuestionType questionType;

    @Schema(description = "Chủ đề / Nhóm câu hỏi")
    private String category;

    @Schema(description = "Thứ tự câu hỏi trong phiên (1, 2, 3,...)")
    private Integer orderIndex;

    @Schema(description = "Có phải là câu hỏi phụ đào sâu (Follow-up) hay không")
    private Boolean isFollowUp;

    @Schema(description = "ID câu hỏi cha (nếu là câu follow-up)")
    private UUID parentQuestionId;

    @Schema(description = "Các từ khóa kỹ thuật kỳ vọng")
    private String expectedKeywords;

    @Schema(description = "Câu trả lời mẫu / lời giải tham khảo chuẩn xác")
    private String sampleAnswer;

    @Schema(description = "Module phỏng vấn (FUNDAMENTALS, PROBLEM_SOLVING, CODE_READING, DEBUGGING, CODING, TESTING, PROJECT_EXPERIENCE, LEARNING_OWNERSHIP)")
    private String module;

    @Schema(description = "Mục tiêu đánh giá năng lực (Competency)")
    private String competency;

    @Schema(description = "Thời lượng dự kiến cho câu hỏi (phút)")
    private Double estimatedDurationMinutes;

    @Schema(description = "Rubric chấm điểm 1-5")
    private String rubric;

    @Schema(description = "Câu trả lời của ứng viên (nếu đã trả lời)")
    private InterviewAnswerResponse answer;

    @Schema(description = "Câu hỏi hành vi / kinh nghiệm thực tế, phù hợp gợi ý theo STAR")
    private boolean starApplicable;

    @Schema(description = "Thời điểm tạo câu hỏi")
    private Instant createdAt;
}
