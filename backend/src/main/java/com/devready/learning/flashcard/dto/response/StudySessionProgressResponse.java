package com.devready.learning.flashcard.dto.response;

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
@Schema(description = "Tiến độ học flashcard cho candidate hiện tại")
public class StudySessionProgressResponse {

    private int totalCards;
    private int masteredCards;
    private int difficultCards;
    private String status;
}
