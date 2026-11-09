package com.devready.learning.quiz.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SubmitQuizRequest {

    @Valid
    private List<QuizAnswerRequest> answers;

    @JsonAlias({"timeSpentSeconds", "time_spent_seconds"})
    private Integer durationSeconds;

    public Integer getTimeSpentSeconds() {
        return durationSeconds;
    }

    public void setTimeSpentSeconds(Integer timeSpentSeconds) {
        this.durationSeconds = timeSpentSeconds;
    }
}