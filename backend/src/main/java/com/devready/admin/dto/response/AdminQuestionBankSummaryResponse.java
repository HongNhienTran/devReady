package com.devready.admin.dto.response;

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
    private String targetLevel;
    private String questionType;
    private Boolean hasDetail;
    private Instant createdAt;
    private Instant updatedAt;
}
