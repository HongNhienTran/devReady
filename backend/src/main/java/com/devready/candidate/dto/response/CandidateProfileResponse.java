package com.devready.candidate.dto.response;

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
    private Position positionGoal;
    private Integer matchScore;
    private MatchScoreBreakdownResponse matchScoreBreakdown;
    private String address;
    private String bio;
    private String education;
    private String experience;
}
