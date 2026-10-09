package com.devready.learning.flashcard.dto.response;

import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardAttemptItem;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class FlashcardChallengeItemResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;
    @JsonSerialize(using = ToStringSerializer.class)
    private Long flashcardId;
    private String term;
    private String definition;
    private Boolean isDifficult;
    private Integer sortOrder;

    public static FlashcardChallengeItemResponse fromEntities(FlashcardAttemptItem item, Flashcard flashcard) {
        return FlashcardChallengeItemResponse.builder()
                .id(item.getId())
                .flashcardId(item.getFlashcardId())
                .term(flashcard.getTerm())
                .definition(flashcard.getDefinition())
                .isDifficult(item.getIsDifficult())
                .sortOrder(flashcard.getSortOrder())
                .build();
    }
}
