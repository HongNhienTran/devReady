package com.devready.learning.quiz.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateQuizRequest {

    @NotBlank(message = "Tiêu đề quiz không được rỗng")
    private String title;

    private String topic;

    @NotNull(message = "Thời gian làm quiz không được để trống")
    @Positive(message = "Thời gian làm quiz phải lớn hơn 0")
    private Integer duration;
}