package com.devready.learning.dto.response;

import com.devready.learning.entity.Flashcard;
import com.devready.learning.entity.FlashcardAttemptItem;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class FlashcardChallengeItemResponse {

    private Long id;
    private UUID flashcardId;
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
