package com.devready.learning.quiz.dto.request;

import com.devready.common.enums.Position;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateQuizRequest {

    @NotBlank(message = "Tiêu đề quiz không được rỗng")
    private String title;

    private String topic;

    private String level;

    private Position targetPosition;

    @NotNull(message = "Thời gian làm quiz không được để trống")
    @Positive(message = "Thời gian làm quiz phải lớn hơn 0")
    private Integer durationMinutes;

    private Boolean isActive;

    private List<QuizQuestionRequestDto> questions;
}
