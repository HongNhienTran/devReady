package com.devready.learning.quiz.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class SubmitQuizRequest {

    @Valid
    @NotEmpty(message = "Danh sách câu trả lời không được rỗng")
    private List<QuizAnswerRequest> answers;
}