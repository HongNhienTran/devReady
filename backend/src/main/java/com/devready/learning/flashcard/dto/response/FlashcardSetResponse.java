package com.devready.learning.flashcard.dto.response;

import com.devready.learning.flashcard.entity.FlashcardSet;
import io.swagger.v3.oas.annotations.media.Schema;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Thông tin tóm tắt bộ flashcard")
public class FlashcardSetResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;
    private String title;
    private String topic;
    private String targetPosition;
    private int totalCards;
    private int masteredCards;
    private int difficultCards;
    private String status;
    private Instant lastStudiedAt;
    @JsonSerialize(using = ToStringSerializer.class)
    private Long attemptId;
    private String attemptStatus;
    @JsonSerialize(using = ToStringSerializer.class)
    private Long lastFlashcard;
    @JsonSerialize(contentUsing = ToStringSerializer.class)
    private List<Long> viewedFlashcardIds;
    private List<FlashcardItemResponse> cards;

    public static FlashcardSetResponse fromEntity(FlashcardSet set, int totalCards, int masteredCards, int difficultCards,
                                                String status, Instant lastStudiedAt) {
        int resolvedTotal = totalCards > 0 ? totalCards : (set.getTotal() != null ? set.getTotal() : 0);
        return FlashcardSetResponse.builder()
                .id(set.getId())
                .title(set.getTitle())
                .topic(set.getTopic())
                .targetPosition(set.getTargetPosition())
                .totalCards(resolvedTotal)
                .masteredCards(masteredCards)
                .difficultCards(difficultCards)
                .status(status)
                .lastStudiedAt(lastStudiedAt)
                .build();
    }
}
