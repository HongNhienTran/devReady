package com.devready.learning.flashcard.dto.response;

import com.devready.learning.flashcard.entity.FlashcardChallenge;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
@Getter
@Builder
public class FlashcardChallengeResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;
    private String title;
    private String description;
    private String status;
    private LocalDate challengeDate;
    private Instant generatedAt;
    private Instant startedAt;
    private Instant completedAt;
    @JsonSerialize(using = ToStringSerializer.class)
    private Long attemptId;
    private List<FlashcardChallengeItemResponse> items;
    private int itemCount;

    public static FlashcardChallengeResponse fromEntity(FlashcardChallenge challenge, Long attemptId,
                                                         List<FlashcardChallengeItemResponse> items) {
        return FlashcardChallengeResponse.builder()
                .id(challenge.getId())
                .title(challenge.getTitle())
                .description(challenge.getDescription())
                .status(challenge.getStatus().name())
                .challengeDate(challenge.getChallengeDate())
                .generatedAt(challenge.getGeneratedAt())
                .startedAt(challenge.getStartedAt())
                .completedAt(challenge.getCompletedAt())
                .attemptId(attemptId)
                .items(items)
                .itemCount(items.size())
                .build();
    }
}
