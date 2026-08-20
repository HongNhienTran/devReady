package com.devready.candidate.dto.response;

import com.devready.common.enums.Career;
import com.devready.common.enums.Position;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandidateProfileResponse {

    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private String avatar;
    private Career careerGoal;
    private Position positionGoal;
    private String address;
    private String bio;
    private String education;
    private String experience;
}
