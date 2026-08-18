package com.devready.candidate.dto.request;

import com.devready.common.enums.Career;
import com.devready.common.enums.Position;
import jakarta.validation.constraints.NotNull;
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
public class SetCareerGoalRequest {

    @NotNull(message = "Chuyên ngành mục tiêu không được để trống")
    private Career careerGoal;

    @NotNull(message = "Vị trí mong muốn không được để trống")
    private Position positionGoal;
}
