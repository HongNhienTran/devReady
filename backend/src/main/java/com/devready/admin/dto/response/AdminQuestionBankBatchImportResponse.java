package com.devready.admin.dto.response;

import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Kết quả kiểm tra (dryRun = true) hoặc import (dryRun = false) file Excel Ngân hàng câu hỏi.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankBatchImportResponse {

    /** true: chỉ kiểm tra, chưa ghi CSDL. */
    private boolean dryRun;

    private int totalReceived;

    // Kết quả kiểm tra (dùng cho preview)
    /** Dòng hợp lệ và chưa tồn tại trong CSDL (sẽ thêm mới). */
    private int validCount;
    /** Dòng hợp lệ nhưng nội dung câu hỏi đã tồn tại trong CSDL. */
    private int duplicateInDbCount;
    /** Dòng không hợp lệ (sai cấu trúc, sai enum, thiếu giá trị, trùng trong file...). */
    private int invalidCount;

    // Kết quả import thực tế
    private int importedCount;
    private int updatedCount;
    /** Dòng trùng CSDL bị bỏ qua (không ghi đè). */
    private int skippedCount;
    /** Dòng không hợp lệ không được import. */
    private int failedCount;

    /** Lỗi cấu trúc dòng tiêu đề: có lỗi thì không dòng nào được xử lý. */
    @Builder.Default
    private List<String> headerErrors = new ArrayList<>();

    @Builder.Default
    private List<RowResult> rows = new ArrayList<>();

    /**
     * Trạng thái từng dòng Excel.
     * dryRun: VALID | DUPLICATE_IN_DB | INVALID — import: IMPORTED | UPDATED | SKIPPED_DUPLICATE | INVALID.
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RowResult {
        private int rowNumber;
        private String status;
        @Builder.Default
        private List<FieldError> errors = new ArrayList<>();
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FieldError {
        /** Tên cột Excel (position, category, targetLevel, ...); null nếu lỗi cả dòng. */
        private String column;
        private String message;
    }
}
