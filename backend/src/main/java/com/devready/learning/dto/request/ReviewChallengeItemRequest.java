package com.devready.learning.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReviewChallengeItemRequest {

    @NotNull
    private Boolean isDifficult;
}
