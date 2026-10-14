package com.devready.ai.service;

import com.devready.ai.entity.MlTrainingSample;
import com.devready.ai.ml.TrainingData;
import com.devready.ai.repository.MlTrainingSampleRepository;
import com.devready.ai.service.impl.AiKnowledgeBaseServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiKnowledgeBaseServiceTest {

    @Mock
    private MlTrainingSampleRepository mlTrainingSampleRepository;

    @InjectMocks
    private AiKnowledgeBaseServiceImpl aiKnowledgeBaseService;

    @BeforeEach
    void setUp() {
        MlTrainingSample sample = MlTrainingSample.builder()
                .label("Java Backend Developer")
                .category("BACKEND")
                .keywords("java, spring boot, postgresql, rest api")
                .build();

        when(mlTrainingSampleRepository.findAll()).thenReturn(List.of(sample));
    }

    @Test
    @DisplayName("Nạp dữ liệu vào In-Memory Cache thành công và tra cứu O(1)")
    void testRefreshCache_LoadsIntoMemorySuccessfully() {
        aiKnowledgeBaseService.refreshCache();

        // Kiểm tra Training Samples từ cache
        List<TrainingData.Sample> samples = aiKnowledgeBaseService.getTrainingSamples();
        assertNotNull(samples);
        assertEquals(1, samples.size());
        assertEquals("Java Backend Developer", samples.get(0).getLabel());
        assertTrue(samples.get(0).getKeywords().contains("spring boot"));
    }

    @Test
    @DisplayName("Fallback an toàn khi CSDL trống")
    void testRefreshCache_EmptyDatabase_FallbackGracefully() {
        when(mlTrainingSampleRepository.findAll()).thenReturn(List.of());

        aiKnowledgeBaseService.refreshCache();

        List<TrainingData.Sample> samples = aiKnowledgeBaseService.getTrainingSamples();
        assertNotNull(samples);
        assertFalse(samples.isEmpty());
    }
}
