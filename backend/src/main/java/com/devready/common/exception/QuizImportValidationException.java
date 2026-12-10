package com.devready.common.exception;

import com.devready.admin.dto.response.FlashcardImportResponse;
import lombok.Getter;

import java.util.List;

/** Lỗi validation khi import quiz từ Excel. Dùng chung kiểu lỗi {row, column, message} với import flashcard. */
@Getter
public class QuizImportValidationException extends RuntimeException {
    private final List<FlashcardImportResponse.ValidationError> errors;

    public QuizImportValidationException(List<FlashcardImportResponse.ValidationError> errors) {
        super("File import quiz không hợp lệ");
        this.errors = errors;
    }
}
