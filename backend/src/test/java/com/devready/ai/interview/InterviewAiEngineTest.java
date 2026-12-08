package com.devready.ai.interview;

import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.devready.ai.interview.impl.InterviewAiEngineImpl;
import com.devready.ai.nlp.RagRetriever;
import com.devready.ai.service.AiTool;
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
        // Test fallback rule engine without external LLM dependency
        aiEngine = new InterviewAiEngineImpl(null, new ObjectMapper());
    }

    @Test
    @DisplayName("Chỉ trả lời câu chào hỏi rồi bỏ qua phần còn lại: điểm giao tiếp giảm theo tỷ lệ tham gia")
    void testSkippedAnswersAreNotCountedAsAnswered() {
        InterviewLogEntry warmUp = InterviewLogEntry.builder()
                .questionType("WARM_UP").answerText("Em xin giới thiệu bản thân").score(80.0f).build();
        InterviewLogEntry skipped = InterviewLogEntry.builder()
                .questionType("TECHNICAL").answerText(InterviewLogEntry.SKIPPED_ANSWER_TEXT).score(0.0f).build();

        InterviewReportResult result = aiEngine.generateFinalReport(
                "Backend Engineer", "FRESHER", List.of(warmUp, skipped), 0.0f, 0.0f);

        assertEquals(40.0f, result.getCommunicationScore());
        assertEquals(0.0f, result.getTechnicalScore());
    }

    @Test
    @DisplayName("Should generate 5 structured initial questions via fallback engine")
    void testGenerateInitialQuestions() {
        List<GeneratedQuestionDto> questions = aiEngine.generateInitialQuestions(
                "Java Backend Engineer",
                "Fresher",
                "Microservices & Caching",
                "Java, Spring Boot, Redis, Kafka, PostgreSQL"
        );

        assertNotNull(questions);
        assertEquals(5, questions.size());

        assertEquals(1, questions.get(0).getOrderIndex());
        assertEquals("WARM_UP", questions.get(0).getQuestionType());

        assertEquals(2, questions.get(1).getOrderIndex());
        assertEquals("TECHNICAL", questions.get(1).getQuestionType());

        assertEquals(3, questions.get(2).getOrderIndex());
        assertEquals("TECHNICAL", questions.get(2).getQuestionType());

        assertEquals(4, questions.get(3).getOrderIndex());
        assertEquals("SITUATIONAL", questions.get(3).getQuestionType());

        assertEquals(5, questions.get(4).getOrderIndex());
        assertEquals("BEHAVIORAL", questions.get(4).getQuestionType());
    }

    @Test
    @DisplayName("Should generate position-adaptive situational and behavioral questions")
    void testGenerateScenarioAndBehavioralQuestions() {
        // Test Backend Developer
        List<GeneratedQuestionDto> beQuestions = aiEngine.generateScenarioAndBehavioralQuestions(
                "BACKEND_DEVELOPER",
                "FRESHER",
                List.of("Java", "Spring Boot", "PostgreSQL"),
                List.of("Hệ thống Đặt vé Xem phim")
        );

        assertNotNull(beQuestions);
        assertEquals(2, beQuestions.size());
        assertEquals("SITUATIONAL", beQuestions.get(0).getQuestionType());
        assertTrue(beQuestions.get(0).getContent().toLowerCase().contains("database") || beQuestions.get(0).getContent().toLowerCase().contains("connection pool"));
        assertEquals("BEHAVIORAL", beQuestions.get(1).getQuestionType());
        assertTrue(beQuestions.get(1).getContent().contains("STAR"));

        // Test Frontend Developer
        List<GeneratedQuestionDto> feQuestions = aiEngine.generateScenarioAndBehavioralQuestions(
                "FRONTEND_DEVELOPER",
                "FRESHER",
                List.of("React", "TypeScript", "Next.js"),
                List.of("Sàn Thương mại Điện tử")
        );

        assertNotNull(feQuestions);
        assertEquals(2, feQuestions.size());
        assertEquals("SITUATIONAL", feQuestions.get(0).getQuestionType());
        assertTrue(feQuestions.get(0).getContent().toLowerCase().contains("giao diện") || feQuestions.get(0).getContent().toLowerCase().contains("render"));
        assertEquals("BEHAVIORAL", feQuestions.get(1).getQuestionType());
        assertTrue(feQuestions.get(1).getContent().contains("STAR"));
    }

    @Test
    @DisplayName("Should detect technical keywords and trigger Dynamic Follow-up (Hỏi xoáy)")
    void testEvaluateAnswerWithFollowUp() {
        String answerWithRedis = "Trong dự án trước, tôi sử dụng Redis để làm Distributed Cache và giải quyết vấn đề nghẽn database khi có lượng lớn truy vấn đồng thời. Cụ thể tôi cấu hình cache-aside pattern kết hợp Redis cluster, đánh index tối ưu SQL query và xử lý bất đồng bộ async await bằng pipeline để giảm tải cho database chính, đảm bảo tính nhất quán dữ liệu.";

        AnswerEvaluationResult result = aiEngine.evaluateAnswer(
                "Backend Engineer",
                "Bạn tối ưu hiệu năng như thế nào?",
                answerWithRedis,
                false
        );

        assertNotNull(result);
        assertTrue(Boolean.TRUE.equals(result.getHasFollowUp()));
        assertNotNull(result.getFollowUpQuestion());
        assertTrue(result.getFollowUpQuestion().contains("Redis"));
        assertTrue(result.getScore() >= 60.0f);
        assertNotNull(result.getFeedback());
        assertNotNull(result.getSuggestedAnswer());
    }

    @Test
    @DisplayName("Should handle empty / low-quality answer properly without follow-up")
    void testEvaluateShortAnswer() {
        String shortAnswer = "Dạ chưa làm ạ";

        AnswerEvaluationResult result = aiEngine.evaluateAnswer(
                "Backend Engineer",
                "Bạn hãy giải thích cơ chế ACID trong Database?",
                shortAnswer,
                false
        );

        assertNotNull(result);
        assertFalse(Boolean.TRUE.equals(result.getHasFollowUp()));
        assertNull(result.getFollowUpQuestion());
        assertTrue(result.getScore() <= 50.0f);
    }

    @Test
    @DisplayName("Should generate comprehensive STAR report and Hire Recommendation")
    void testGenerateFinalReport() {
        List<InterviewLogEntry> logs = List.of(
                InterviewLogEntry.builder().questionIndex(1).questionText("Giới thiệu").answerText("Tôi là Dev với 3 năm kinh nghiệm").score(80.0f).build(),
                InterviewLogEntry.builder().questionIndex(2).questionText("REST vs GraphQL").answerText("REST dùng HTTP methods chuẩn, GraphQL dùng single endpoint với query linh hoạt").score(85.0f).build(),
                InterviewLogEntry.builder().questionIndex(3).questionText("Redis Cache").answerText("Redis in-memory cache giúp giảm 80% query xuống DB").score(90.0f).build()
        );

        InterviewReportResult report = aiEngine.generateFinalReport(
                "Backend Engineer",
                "Fresher",
                logs,
                90.0f, // Focus Score
                88.0f  // Attire Score
        );

        assertNotNull(report);
        assertTrue(report.getOverallScore() >= 75.0f);
        assertNotNull(report.getRecommendation());
        assertFalse(report.getStrengths().isEmpty());
        assertFalse(report.getWeaknesses().isEmpty());
        assertNotNull(report.getStarBreakdown());
        assertNotNull(report.getActionPlan());
    }

    @Test
    @DisplayName("Should classify WARM_UP to Communication, PROJECT_EXPERIENCE to Technical, and apply exact Video/Chat weights")
    void testUnifiedScoringGroupingAndWeights() {
        List<InterviewLogEntry> logs = List.of(
                InterviewLogEntry.builder().questionIndex(1).questionType("WARM_UP").module("LEARNING_OWNERSHIP")
                        .questionText("Giới thiệu").answerText("Em là lập trình viên Java").score(70.0f).build(),
                InterviewLogEntry.builder().questionIndex(2).questionType("TECHNICAL").module("FUNDAMENTALS")
                        .questionText("JVM").answerText("Heap và Stack").score(80.0f).build(),
                InterviewLogEntry.builder().questionIndex(3).questionType("TECHNICAL").module("PROJECT_EXPERIENCE")
                        .questionText("Dự án").answerText("Thiết kế REST API với Spring Boot").score(90.0f).build(),
                InterviewLogEntry.builder().questionIndex(4).questionType("SITUATIONAL").module("PROBLEM_SOLVING")
                        .questionText("Xử lý nghẽn").answerText("Tối ưu query và thêm index").score(60.0f).build()
        );

        // Tech = (80 + 90) / 2 = 85.0; Prob = 60.0; Comm = 70.0
        // Video: 85*0.45 + 60*0.25 + 70*0.15 + 100*0.075 + 80*0.075 = 38.25 + 15 + 10.5 + 7.5 + 6.0 = 77.25 -> 77.3
        InterviewReportResult videoReport = aiEngine.generateFinalReport("Backend Developer", "FRESHER", logs, 100.0f, 80.0f);
        assertEquals(85.0f, videoReport.getTechnicalScore());
        assertEquals(60.0f, videoReport.getProblemSolvingScore());
        assertEquals(70.0f, videoReport.getCommunicationScore());
        assertEquals(77.3f, videoReport.getOverallScore());

        // Chat (focus = 0, attire = 0): 85*0.50 + 60*0.30 + 70*0.20 = 42.5 + 18.0 + 14.0 = 74.5
        InterviewReportResult chatReport = aiEngine.generateFinalReport("Backend Developer", "FRESHER", logs, 0.0f, 0.0f);
        assertEquals(85.0f, chatReport.getTechnicalScore());
        assertEquals(60.0f, chatReport.getProblemSolvingScore());
        assertEquals(70.0f, chatReport.getCommunicationScore());
        assertEquals(74.5f, chatReport.getOverallScore());
    }

    @Test
    @DisplayName("Should rank documents via Hybrid RAG Retriever and execute AiTool safely")
    void testHybridRagAndToolCalling() throws Exception {
        List<RagRetriever.RagDocument<String>> docs = List.of(
                new RagRetriever.RagDocument<>("1", "CSS Flexbox Grid và Responsive UI trên trình duyệt", "DOC_CSS"),
                new RagRetriever.RagDocument<>("2", "Tối ưu truy vấn SQL, đánh Index PostgreSQL và xử lý Deadlock Database", "DOC_SQL"),
                new RagRetriever.RagDocument<>("3", "Quản lý state React Hook useEffect và Virtual DOM", "DOC_REACT")
        );

        List<RagRetriever.ScoredDocument<String>> top = RagRetriever.retrieveTopK(
                "Làm sao để tối ưu hóa câu lệnh SQL bị chậm bằng Index trong PostgreSQL Database?",
                docs,
                2,
                0.20
        );

        assertFalse(top.isEmpty());
        assertEquals("DOC_SQL", top.get(0).payload());
        assertTrue(top.get(0).score() > 0.25);

        ObjectMapper mapper = new ObjectMapper();
        List<AiTool> tools = AiTool.createInterviewTools(
                () -> "{\"weaknesses\":[\"SQL Indexing\"]}",
                query -> "{\"rubric\":\"" + query + "\"}"
        );
        assertEquals(2, tools.size());

        AiTool rubricTool = tools.stream()
                .filter(t -> "lookup_question_bank_rubric".equals(t.name()))
                .findFirst()
                .orElseThrow();
        String toolOut = rubricTool.executeSafely(mapper.readTree("{\"topicQuery\":\"Spring Boot Transaction\"}"));
        assertTrue(toolOut.contains("Spring Boot Transaction"));
    }
}
