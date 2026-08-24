package com.devready.resume.dto.response;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvDataResponse {

    private UUID id;
    private UUID cvId;
    private String extractedText;
    private String skills;
    private String experience;
    private String education;
}
