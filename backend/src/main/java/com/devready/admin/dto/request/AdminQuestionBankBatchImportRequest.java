package com.devready.admin.dto.request;

import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankBatchImportRequest {

    /**
     * Danh sách dòng dữ liệu. Không cascade @Valid: từng dòng được kiểm tra riêng để báo lỗi theo dòng/cột
     * thay vì từ chối cả file.
     */
    @NotEmpty(message = "Danh sách câu hỏi import không được để trống")
    private List<AdminQuestionBankRequest> questions;

    /** Dòng tiêu đề (dòng 1) của file Excel, dùng để kiểm tra đúng 11 cột chuẩn. */
    private List<String> headers;

    @Builder.Default
    private Boolean overwriteDuplicates = false;
}
