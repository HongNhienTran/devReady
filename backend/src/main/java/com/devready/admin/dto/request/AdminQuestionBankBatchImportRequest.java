package com.devready.admin.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminQuestionBankBatchImportRequest {

    @NotEmpty(message = "Danh sách câu hỏi import không được để trống")
    @Valid
    private List<AdminQuestionBankRequest> questions;

    @Builder.Default
    private Boolean overwriteDuplicates = false;
}
