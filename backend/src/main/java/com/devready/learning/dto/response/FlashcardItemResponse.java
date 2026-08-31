package com.devready.learning.dto.response;

import com.devready.learning.entity.Flashcard;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Chi tiết một flashcard")
public class FlashcardItemResponse {

    private UUID id;
    private String term;
    private String definition;
    private String codeExample;
    private boolean difficult;
    private Integer sortOrder;

    public static FlashcardItemResponse fromEntity(Flashcard flashcard) {
        return FlashcardItemResponse.builder()
                .id(flashcard.getId())
                .term(flashcard.getTerm())
                .definition(flashcard.getDefinition())
                .codeExample(flashcard.getCodeExample())
                .sortOrder(flashcard.getSortOrder())
                .build();
    }
}
