package com.devready.learning.streak.controller;

import com.devready.learning.streak.dto.response.LearningProgressResponse;
import com.devready.learning.streak.service.LearningProgressService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class LearningProgressControllerTest {

    private MockMvc mockMvc;

    @Mock
    private LearningProgressService learningProgressService;

    @InjectMocks
    private LearningProgressController learningProgressController;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        mockMvc = MockMvcBuilders.standaloneSetup(learningProgressController).build();
    }

    @Test
    void getLearningProgress_shouldReturnOk() throws Exception {
        UUID candidateId = UUID.randomUUID();
        when(learningProgressService.getLearningProgress(candidateId)).thenReturn(response(candidateId));

        mockMvc.perform(get("/learning/progress/{candidateId}", candidateId))
                .andExpect(status().isOk());
    }

    @Test
    void createLearningProgress_shouldReturnCreated() throws Exception {
        UUID candidateId = UUID.randomUUID();
        when(learningProgressService.createLearningProgress(candidateId)).thenReturn(response(candidateId));

        mockMvc.perform(post("/learning/progress/{candidateId}", candidateId))
                .andExpect(status().isCreated());
    }

    @Test
    void updateLearningProgress_shouldReturnOk() throws Exception {
        UUID candidateId = UUID.randomUUID();
        when(learningProgressService.updateLearningProgress(any(), any())).thenReturn(response(candidateId));
        String request = "{\"streak\":3,\"totalFlashcards\":10,\"totalQuizzes\":2,\"totalInterviews\":1}";

        mockMvc.perform(put("/learning/progress/{candidateId}", candidateId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isOk());
    }

    @Test
    void updateLearningProgress_shouldRejectNegativeValue() throws Exception {
        UUID candidateId = UUID.randomUUID();
        String request = objectMapper.writeValueAsString(java.util.Map.of("streak", -1));

        mockMvc.perform(put("/learning/progress/{candidateId}", candidateId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest());
    }

    private LearningProgressResponse response(UUID candidateId) {
        return LearningProgressResponse.builder()
                .candidateId(candidateId)
                .streak(0)
                .totalFlashcards(0)
                .totalQuizzes(0)
                .totalInterviews(0)
                .updatedAt(LocalDateTime.now())
                .build();
    }
}
