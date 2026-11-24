package com.devready.admin.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankBatchImportResponse {
    private int totalReceived;
    private int importedCount;
    private int updatedCount;
    private int skippedCount;
}
