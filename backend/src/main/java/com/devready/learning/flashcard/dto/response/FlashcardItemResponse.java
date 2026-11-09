package com.devready.learning.flashcard.dto.response;

import com.devready.learning.flashcard.entity.Flashcard;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Chi tiết một flashcard")
public class FlashcardItemResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;
    private String term;
    private String definition;
    private boolean difficult;
    private Integer sortOrder;

    public static FlashcardItemResponse fromEntity(Flashcard flashcard) {
        return FlashcardItemResponse.builder()
                .id(flashcard.getId())
                .term(flashcard.getTerm())
                .definition(flashcard.getDefinition())
                .sortOrder(flashcard.getSortOrder())
                .build();
    }
}
