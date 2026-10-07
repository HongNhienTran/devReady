package com.devready.ai.service;

import com.devready.ai.entity.BenchmarkJd;
import com.devready.ai.entity.MlTrainingSample;
import com.devready.ai.ml.TrainingData;
import com.devready.ai.repository.BenchmarkJdRepository;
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
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiKnowledgeBaseServiceTest {

    @Mock
    private BenchmarkJdRepository benchmarkJdRepository;

    @Mock
    private MlTrainingSampleRepository mlTrainingSampleRepository;

    @InjectMocks
    private AiKnowledgeBaseServiceImpl aiKnowledgeBaseService;

    @BeforeEach
    void setUp() {
        BenchmarkJd backendJd = BenchmarkJd.builder()
                .positionCategory("BACKEND")
                .titleTemplate("VỊ TRÍ: KỸ SƯ BACKEND ({{LEVEL_UPPER}})")
                .defaultTechStack("Java, Spring Boot, PostgreSQL")
                .templateContent("Mô tả: {{POSITION}} cấp bậc {{LEVEL}}, công nghệ {{TECH_STACK}}.")
                .build();

        MlTrainingSample sample = MlTrainingSample.builder()
                .label("Java Backend Developer")
                .category("BACKEND")
                .keywords("java, spring boot, postgresql, rest api")
                .build();

        when(benchmarkJdRepository.findAll()).thenReturn(List.of(backendJd));
        when(mlTrainingSampleRepository.findAll()).thenReturn(List.of(sample));
    }

    @Test
    @DisplayName("Nạp dữ liệu vào In-Memory Cache thành công và tra cứu O(1)")
    void testRefreshCache_LoadsIntoMemorySuccessfully() {
        aiKnowledgeBaseService.refreshCache();

        // 1. Kiểm tra Benchmark JD từ cache
        String jd = aiKnowledgeBaseService.getBenchmarkJd("Backend Developer", "Senior", "Java, Spring, Kafka");
        assertNotNull(jd);
        assertTrue(jd.contains("Senior"));
        assertTrue(jd.contains("Kafka"));

        // 2. Kiểm tra Training Samples từ cache
        List<TrainingData.Sample> samples = aiKnowledgeBaseService.getTrainingSamples();
        assertNotNull(samples);
        assertEquals(1, samples.size());
        assertEquals("Java Backend Developer", samples.get(0).getLabel());
        assertTrue(samples.get(0).getKeywords().contains("spring boot"));
    }

    @Test
    @DisplayName("Tìm kiếm Benchmark JD theo category từ cache")
    void testGetBenchmarkJdByCategory() {
        aiKnowledgeBaseService.refreshCache();

        Optional<BenchmarkJd> result = aiKnowledgeBaseService.getBenchmarkJdByCategory("BACKEND");
        assertTrue(result.isPresent());
        assertEquals("BACKEND", result.get().getPositionCategory());

        // Category không tồn tại
        Optional<BenchmarkJd> missing = aiKnowledgeBaseService.getBenchmarkJdByCategory("UNKNOWN");
        assertTrue(missing.isEmpty());
    }

    @Test
    @DisplayName("Fallback an toàn khi CSDL trống")
    void testRefreshCache_EmptyDatabase_FallbackGracefully() {
        when(benchmarkJdRepository.findAll()).thenReturn(List.of());
        when(mlTrainingSampleRepository.findAll()).thenReturn(List.of());

        aiKnowledgeBaseService.refreshCache();

        // Vẫn lấy được fallback mặc định không bị NullPointerException
        String jd = aiKnowledgeBaseService.getBenchmarkJd("Frontend Developer", "Junior", "React");
        assertNotNull(jd);
        assertTrue(jd.contains("FRONTEND"));

        List<TrainingData.Sample> samples = aiKnowledgeBaseService.getTrainingSamples();
        assertNotNull(samples);
        assertFalse(samples.isEmpty());
    }
}
