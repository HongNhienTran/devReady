package com.devready.admin.dto.response;

import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFlashcardResponse {

    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;
    @JsonSerialize(using = ToStringSerializer.class)
    private Long setId;
    private String setTitle;
    private String technology; // topic
    private String level;
    private String targetPosition;
    private String frontQuestion; // term
    private String backAnswer;    // definition
    private String codeExample;
    private Integer sortOrder;
    private Instant createdAt;
}
