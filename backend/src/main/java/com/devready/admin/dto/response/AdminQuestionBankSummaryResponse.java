package com.devready.admin.dto.response;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.TargetLevel;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

/**
 * DTO rút gọn phục vụ danh sách phân trang trên màn hình Quản trị.
 * Không tải các trường nặng (answerDetail/sampleAnswer, codeExamples/codeSnippet, tags/expectedKeywords, source)
 * nhằm tối ưu băng thông và truy vấn PostgreSQL.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankSummaryResponse {
    private UUID id;
    private String externalId;
    private String question;
    private String category;
    private String targetPositions;
    private TargetLevel targetLevel;
    private DifficultyLevel difficultyLevel;
    private String questionType;
    private Boolean hasDetail;
    private Instant createdAt;
    private Instant updatedAt;
}
