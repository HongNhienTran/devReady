package com.devready.ai.interview;

import com.devready.ai.embedding.SemanticEmbeddingService;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.impl.InterviewAiEngineImpl;
import com.devready.ai.service.AiTool;
import com.devready.common.exception.BusinessException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class InterviewAiEngineTest {

    private InterviewAiEngine aiEngine;

    @BeforeEach
    void setUp() {
        aiEngine = new InterviewAiEngineImpl(null, new ObjectMapper());
    }

    @Test
    @DisplayName("Should throw BusinessException when LLM is unavailable for initial questions")
    void testGenerateInitialQuestions_ThrowsWhenLlmUnavailable() {
        assertThrows(BusinessException.class, () -> aiEngine.generateInitialQuestions(
                "Java Backend Engineer",
                "Fresher",
                "Microservices & Caching",
                "Java, Spring Boot, Redis, Kafka, PostgreSQL"
        ));
    }

    @Test
    @DisplayName("Should throw BusinessException when LLM is unavailable for answer evaluation")
    void testEvaluateAnswer_ThrowsWhenLlmUnavailable() {
        assertThrows(BusinessException.class, () -> aiEngine.evaluateAnswer(
                "Backend Developer",
                "FRESHER",
                "Giải thích cơ chế index trong PostgreSQL?",
                "Index giúp tăng tốc độ truy vấn bằng cấu trúc B-Tree.",
                false,
                "B-Tree, tốc độ truy vấn",
                "Chi tiết về B-Tree và đánh đổi khi ghi dữ liệu.",
                null
        ));
    }

    @Test
    @DisplayName("Should throw BusinessException when LLM is unavailable for final report")
    void testGenerateFinalReport_ThrowsWhenLlmUnavailable() {
        InterviewLogEntry warmUp = InterviewLogEntry.builder()
                .questionType("WARM_UP").answerText("Em xin giới thiệu bản thân").score(80.0f).build();

        assertThrows(BusinessException.class, () -> aiEngine.generateFinalReport(
                "Backend Engineer", "FRESHER", List.of(warmUp), 85.0f, 90.0f));
    }

    private static void assertAiUnavailable(org.junit.jupiter.api.function.Executable call) {
        BusinessException ex = assertThrows(BusinessException.class, call);
        assertEquals(com.devready.common.exception.ErrorCode.AI_SERVICE_UNAVAILABLE, ex.getErrorCode(), ex.getMessage());
        assertEquals(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE, ex.getStatus());
        assertFalse(ex.getMessage().isBlank());
    }

    @Test
    @DisplayName("Không có AiService lẫn ChatModel: mọi hàm AI ném AI_SERVICE_UNAVAILABLE (HTTP 503), không phải lỗi 500")
    void testAllAiCallsReportServiceUnavailable() {
        InterviewAiEngine engine = new InterviewAiEngineImpl(null, null, new ObjectMapper());
        InterviewLogEntry answered = InterviewLogEntry.builder()
                .questionType("TECHNICAL").answerText("Index dùng cấu trúc B-Tree").score(70.0f).build();

        assertAiUnavailable(() -> engine.generateInitialQuestions("Backend Developer", "INTERN", "Java", "Java"));
        assertAiUnavailable(() -> engine.evaluateAnswer("Backend Developer", "INTERN", "Index là gì?",
                "Index dùng B-Tree", false, "B-Tree", "B-Tree", null));
        assertAiUnavailable(() -> engine.generateFinalReport("Backend Developer", "INTERN", List.of(answered), 0f, 0f));
        assertAiUnavailable(() -> engine.generateScenarioAndBehavioralQuestions("Backend Developer", "INTERN",
                List.of("Java"), List.of("Hệ thống đặt sân")));
    }

    @Test
    @DisplayName("AiTool should register interview function calling tools and execute safely")
    void testInterviewAgentTools() {
        List<AiTool> tools = AiTool.createInterviewTools(
                () -> "{\"weaknesses\": [\"SQL Indexing\"]}",
                query -> "{\"referenceQuestion\": \"B-Tree Index?\"}"
        );

        assertEquals(2, tools.size());
        List<String> names = tools.stream().map(AiTool::name).toList();
        assertTrue(names.containsAll(List.of("get_candidate_past_weaknesses", "lookup_question_bank_rubric")));
        AiTool weaknessTool = tools.stream()
                .filter(t -> "get_candidate_past_weaknesses".equals(t.name()))
                .findFirst()
                .orElseThrow();
        assertTrue(weaknessTool.executeSafely(null).contains("SQL Indexing"));
    }

    @Test
    @DisplayName("SemanticEmbeddingService cosineSimilarity and pgvector literal formatting")
    void testSemanticEmbeddingHelpers() {
        SemanticEmbeddingService svc = new SemanticEmbeddingService(null);
        assertFalse(svc.isAvailable());
        assertEquals(1.0, svc.cosineSimilarity(new float[]{1f, 0f}, new float[]{1f, 0f}), 1e-6);
        assertEquals(0.0, svc.cosineSimilarity(new float[]{1f, 0f}, new float[]{0f, 1f}), 1e-6);
        assertEquals("[0.500000,-0.250000]", svc.toPgVectorLiteral(new float[]{0.5f, -0.25f}));
    }
}
