package com.devready.common.exception;

import com.devready.admin.dto.response.FlashcardImportResponse;
import lombok.Getter;

import java.util.List;

@Getter
public class FlashcardImportValidationException extends RuntimeException {
    private final List<FlashcardImportResponse.ValidationError> errors;

    public FlashcardImportValidationException(List<FlashcardImportResponse.ValidationError> errors) {
        super("File import flashcard không hợp lệ");
        this.errors = errors;
    }
}