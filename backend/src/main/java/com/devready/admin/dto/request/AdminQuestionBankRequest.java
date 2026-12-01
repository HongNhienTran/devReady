package com.devready.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankRequest {

    private String externalId;

    @NotBlank(message = "Nội dung câu hỏi không được để trống")
    private String question;

    private String answerDetail;

    private String codeExamples;

    @NotBlank(message = "Danh mục / chuyên môn không được để trống")
    private String category;

    private String tags;

    private String targetPositions;

    /** Cấp bậc mục tiêu: INTERN | FRESHER */
    private String targetLevel;

    /** Độ khó: BASIC | INTERMEDIATE | ADVANCED */
    private String difficultyLevel;

    private String questionType;

    private String source;

    /** Gợi ý module phỏng vấn (cột module_hint khi Import Excel). */
    private String moduleHint;

    /** Số dòng trong file Excel (chỉ dùng khi Import hàng loạt để báo lỗi theo dòng). */
    private Integer rowNumber;
}

