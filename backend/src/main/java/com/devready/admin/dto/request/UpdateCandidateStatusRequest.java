package com.devready.admin.dto.request;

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
public class UpdateCandidateStatusRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private String status; // ACTIVE, LOCKED
}
