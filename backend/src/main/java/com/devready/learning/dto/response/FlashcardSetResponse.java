package com.devready.learning.dto.response;

import com.devready.learning.entity.FlashcardSet;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Thông tin tóm tắt bộ flashcard")
public class FlashcardSetResponse {

    private UUID id;
    private String title;
    private String topic;
    private String technology;
    private String level;
    private String targetPosition;
    private int totalCards;
    private int masteredCards;
    private int difficultCards;
    private String status;
    private Instant lastStudiedAt;
    private UUID attemptId;
    private String attemptStatus;
    private List<FlashcardItemResponse> cards;

    public static FlashcardSetResponse fromEntity(FlashcardSet set, int totalCards, int masteredCards, int difficultCards,
                                                String status, Instant lastStudiedAt) {
        return FlashcardSetResponse.builder()
                .id(set.getId())
                .title(set.getTitle())
                .topic(set.getTopic())
                .technology(set.getTechnology())
                .level(set.getLevel())
                .targetPosition(set.getTargetPosition())
                .totalCards(totalCards)
                .masteredCards(masteredCards)
                .difficultCards(difficultCards)
                .status(status)
                .lastStudiedAt(lastStudiedAt)
                .build();
    }
}
