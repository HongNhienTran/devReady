package com.devready.admin.dto.response;

import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFlashcardSetResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;
    private String title;
    private String topic;
    private String targetPosition;
    private Integer total;
    private Long attemptCount;
    private List<FlashcardCardDto> flashcards;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FlashcardCardDto {
        @JsonSerialize(using = ToStringSerializer.class)
        private Long id;
        private String term;
        private String definition;
        private Integer sortOrder;
    }
}
