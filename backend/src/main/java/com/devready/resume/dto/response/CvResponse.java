package com.devready.resume.dto.response;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvResponse {

    private UUID id;
    private UUID candidateId;
    private String fileName;
    private String fileUrl;
    private String fileType;
    private Long fileSize;
    private Boolean isDefault;
    private Instant uploadedAt;
    private Float latestScore;
}
