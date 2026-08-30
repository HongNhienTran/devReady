package com.devready.ai.interview.impl;

import com.devready.ai.cv.TechStackMatcher;
import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.InterviewPromptTemplates;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Slf4j
@Service
public class InterviewAiEngineImpl implements InterviewAiEngine {

    private final ChatModel chatModel;
    private final ObjectMapper objectMapper;

    @Autowired
    public InterviewAiEngineImpl(@Autowired(required = false) ChatModel chatModel,
                                 ObjectMapper objectMapper) {
        this.chatModel = chatModel;
        this.objectMapper = objectMapper;
    }

    @Override
    public List<GeneratedQuestionDto> generateInitialQuestions(String position, String level, String topic, String cvSkills) {
        String pos = position != null && !position.isBlank() ? position : "Backend Developer";
        String lvl = level != null && !level.isBlank() ? level : "Junior";
        String top = topic != null && !topic.isBlank() ? topic : "Lập trình web & Cơ sở dữ liệu";
        String skills = cvSkills != null && !cvSkills.isBlank() ? cvSkills : "Java, Spring Boot, MySQL, REST API";

        if (chatModel != null) {
            try {
                String promptText = String.format(InterviewPromptTemplates.GENERATE_INITIAL_QUESTIONS_PROMPT, pos, lvl, top, skills);
                Prompt prompt = new Prompt(List.of(
                        new SystemMessage(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT),
                        new UserMessage(promptText)
                ));

                String rawResponse = chatModel.call(prompt).getResult().getOutput().getContent();
                log.info(">>> [InterviewAiEngine] LLM sinh câu hỏi khởi tạo thành công");
                JsonNode root = parseJsonSafely(rawResponse);
                if (root != null && root.has("questions") && root.get("questions").isArray()) {
                    List<GeneratedQuestionDto> result = new ArrayList<>();
                    for (JsonNode qNode : root.get("questions")) {
                        result.add(GeneratedQuestionDto.builder()
                                .orderIndex(qNode.path("orderIndex").asInt(result.size() + 1))
                                .content(qNode.path("content").asText())
                                .questionType(qNode.path("questionType").asText("TECHNICAL"))
                                .category(qNode.path("category").asText("Chuyên môn"))
                                .expectedKeywords(qNode.path("expectedKeywords").asText())
                                .build());
                    }
                    if (!result.isEmpty()) {
                        return result;
                    }
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewAiEngine] LLM generateInitialQuestions gặp sự cố, chuyển sang Expert Fallback: {}", e.getMessage());
            }
        }

        return getFallbackInitialQuestions(pos, lvl, skills);
    }

    @Override
    public AnswerEvaluationResult evaluateAnswer(String position, String questionText, String answerText, boolean isFollowUp) {
        String pos = position != null && !position.isBlank() ? position : "Software Engineer";
        String ans = answerText != null && !answerText.isBlank() ? answerText : "Không có câu trả lời / im lặng";

        if (chatModel != null) {
            try {
                String promptText = String.format(InterviewPromptTemplates.EVALUATE_ANSWER_PROMPT, pos, questionText, ans, isFollowUp ? "Câu hỏi phụ (Follow-up)" : "Câu hỏi chính");
                Prompt prompt = new Prompt(List.of(
                        new SystemMessage(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT),
                        new UserMessage(promptText)
                ));

                String rawResponse = chatModel.call(prompt).getResult().getOutput().getContent();
                JsonNode root = parseJsonSafely(rawResponse);
                if (root != null) {
                    float score = (float) root.path("score").asDouble(75.0);
                    String feedback = root.path("feedback").asText("Ứng viên trả lời rành mạch, có hiểu biết về chủ đề.");
                    String suggestedAnswer = root.path("suggestedAnswer").asText("Nên nêu rõ nguyên lý hoạt động và ví dụ dự án thực tế.");
                    String followUp = root.hasNonNull("followUpQuestion") && !root.get("followUpQuestion").asText().isBlank()
                            ? root.get("followUpQuestion").asText() : null;

                    return AnswerEvaluationResult.builder()
                            .score(score)
                            .feedback(feedback)
                            .suggestedAnswer(suggestedAnswer)
                            .followUpQuestion(followUp)
                            .hasFollowUp(followUp != null && !followUp.isBlank())
                            .build();
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewAiEngine] LLM evaluateAnswer gặp sự cố, chuyển sang Expert Fallback: {}", e.getMessage());
            }
        }

        return evaluateAnswerFallback(pos, questionText, ans, isFollowUp);
    }

    @Override
    public InterviewReportResult generateFinalReport(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        String pos = position != null && !position.isBlank() ? position : "Software Engineer";
        String lvl = level != null && !level.isBlank() ? level : "Junior";

        if (chatModel != null) {
            try {
                String logsJson = objectMapper.writeValueAsString(logs);
                String promptText = String.format(InterviewPromptTemplates.GENERATE_FINAL_REPORT_PROMPT, pos, lvl, focusScore, attireScore, logsJson);
                Prompt prompt = new Prompt(List.of(
                        new SystemMessage(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT),
                        new UserMessage(promptText)
                ));

                String rawResponse = chatModel.call(prompt).getResult().getOutput().getContent();
                JsonNode root = parseJsonSafely(rawResponse);
                if (root != null) {
                    float overall = (float) root.path("overallScore").asDouble(78.0);
                    float tech = (float) root.path("technicalScore").asDouble(80.0);
                    float prob = (float) root.path("problemSolvingScore").asDouble(75.0);
                    float comm = (float) root.path("communicationScore").asDouble(80.0);
                    float conf = (float) root.path("confidenceScore").asDouble(78.0);
                    String rec = root.path("recommendation").asText("HIRE");
                    String summary = root.path("overallSummary").asText("Ứng viên thể hiện thái độ tích cực, có tiềm năng phát triển tốt.");

                    List<String> strengths = extractStringList(root.get("strengths"));
                    List<String> weaknesses = extractStringList(root.get("weaknesses"));
                    List<String> starBreakdown = extractStringList(root.get("starBreakdown"));
                    List<String> actionPlan = extractStringList(root.get("actionPlan"));

                    return InterviewReportResult.builder()
                            .overallScore(overall)
                            .technicalScore(tech)
                            .problemSolvingScore(prob)
                            .communicationScore(comm)
                            .confidenceScore(conf)
                            .recommendation(rec)
                            .strengths(strengths.isEmpty() ? List.of("Nắm bắt nhanh yêu cầu phỏng vấn", "Giao tiếp rõ ràng") : strengths)
                            .weaknesses(weaknesses.isEmpty() ? List.of("Cần đào sâu hơn về kiến trúc phân tán", "Nâng cao tốc độ giải quyết bài toán") : weaknesses)
                            .overallSummary(summary)
                            .starBreakdown(starBreakdown)
                            .actionPlan(actionPlan)
                            .build();
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewAiEngine] LLM generateFinalReport gặp sự cố, chuyển sang Expert Fallback: {}", e.getMessage());
            }
        }

        return generateFinalReportFallback(pos, lvl, logs, focusScore, attireScore);
    }

    private List<GeneratedQuestionDto> getFallbackInitialQuestions(String position, String level, String cvSkills) {
        List<GeneratedQuestionDto> list = new ArrayList<>();
        list.add(GeneratedQuestionDto.builder()
                .orderIndex(1)
                .content("Chào bạn! Hãy giới thiệu ngắn gọn về bản thân, quá trình học tập/làm việc và dự án gần đây nhất mà bạn tâm đắc.")
                .questionType("WARM_UP")
                .category("Giới thiệu & Tổng quan")
                .expectedKeywords("kinh nghiệm, công nghệ, dự án, vai trò")
                .build());

        list.add(GeneratedQuestionDto.builder()
                .orderIndex(2)
                .content("Đối với vị trí " + position + ", bạn hãy giải thích nguyên lý hoạt động cơ bản của RESTful API và cách xử lý xác thực (Authentication/Authorization) an toàn trong hệ thống.")
                .questionType("TECHNICAL")
                .category("Kiến thức nền tảng")
                .expectedKeywords("REST, JWT, OAuth2, Stateless, Session, HTTP Status")
                .build());

        list.add(GeneratedQuestionDto.builder()
                .orderIndex(3)
                .content("Khi làm việc với Cơ sở dữ liệu và các công nghệ (" + cvSkills + "), bạn đã từng tối ưu hóa Index hoặc xử lý vấn đề N+1 Query như thế nào?")
                .questionType("TECHNICAL")
                .category("Kiến thức nâng cao & Tối ưu")
                .expectedKeywords("B-Tree, Index, N+1, Fetch Join, EntityGraph, Cache")
                .build());

        list.add(GeneratedQuestionDto.builder()
                .orderIndex(4)
                .content("Tình huống thực tế: Giả sử hệ thống backend gặp tình trạng nghẽn kết nối và latency tăng vọt lên 5 giây trong giờ cao điểm. Bạn sẽ thực hiện các bước điều tra và khắc phục sự cố này ra sao?")
                .questionType("SITUATIONAL")
                .category("Xử lý sự cố thực tế")
                .expectedKeywords("Logging, APM, Connection Pool, Database Lock, Redis Cache, Load Balancer")
                .build());

        list.add(GeneratedQuestionDto.builder()
                .orderIndex(5)
                .content("Bạn hãy chia sẻ một tình huống khi bạn và đồng nghiệp bất đồng ý kiến về giải pháp kỹ thuật hoặc khi gặp deadline gấp. Bạn đã giải quyết để đảm bảo tiến độ dự án như thế nào?")
                .questionType("BEHAVIORAL")
                .category("Kỹ năng làm việc nhóm & Mô hình STAR")
                .expectedKeywords("Lắng nghe, Thuyết phục, Proof of Concept, Cam kết, Trách nhiệm")
                .build());

        return list;
    }

    private AnswerEvaluationResult evaluateAnswerFallback(String position, String questionText, String answerText, boolean isFollowUp) {
        String cleanAns = answerText != null ? answerText.trim() : "";
        int wordCount = cleanAns.isEmpty() ? 0 : cleanAns.split("\\s+").length;

        if (cleanAns.length() < 20 || wordCount < 6) {
            return AnswerEvaluationResult.builder()
                    .score(40.0f)
                    .feedback("Câu trả lời quá ngắn hoặc chưa đưa ra được thông tin cụ thể. Bạn nên giải thích chi tiết hơn kèm theo ví dụ dự án.")
                    .suggestedAnswer("Nêu rõ định nghĩa, nguyên lý hoạt động, cách ứng dụng thực tế và lợi ích mang lại.")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        Set<String> matchedTech = TechStackMatcher.extractTechnologies(cleanAns);

        float baseScore = 65.0f;
        if (wordCount > 30) baseScore += 15.0f;
        if (!matchedTech.isEmpty()) baseScore += Math.min(matchedTech.size() * 5.0f, 15.0f);
        baseScore = Math.min(baseScore, 95.0f);

        String followUp = null;
        if (!isFollowUp && !matchedTech.isEmpty()) {
            for (String tech : matchedTech) {
                if (tech.equalsIgnoreCase("Redis")) {
                    followUp = "Bạn có nhắc đến Redis, vậy bạn xử lý vấn đề Cache Avalanche và Cache Penetration như thế nào?";
                    break;
                } else if (tech.equalsIgnoreCase("Kafka")) {
                    followUp = "Bạn có thể giải thích cơ chế Consumer Group và cách đảm bảo Exactly-Once Processing trong Kafka không?";
                    break;
                } else if (tech.equalsIgnoreCase("PostgreSQL") || tech.equalsIgnoreCase("MySQL") || tech.equalsIgnoreCase("SQL")) {
                    followUp = "Trong hệ quản trị CSDL, bạn phân biệt giữa B-Tree Index và Hash Index như thế nào và khi nào nên dùng từng loại?";
                    break;
                } else if (tech.equalsIgnoreCase("Spring Boot") || tech.equalsIgnoreCase("Spring")) {
                    followUp = "Trong Spring Boot, vòng đời (Bean Lifecycle) diễn ra như thế nào và sự khác nhau giữa @Component và @Bean là gì?";
                    break;
                } else if (tech.equalsIgnoreCase("React") || tech.equalsIgnoreCase("ReactJS") || tech.equalsIgnoreCase("React JS")) {
                    followUp = "Trong React, cơ chế Virtual DOM và Reconciliation Algorithm hoạt động ra sao để tối ưu việc render?";
                    break;
                }
            }
        }

        return AnswerEvaluationResult.builder()
                .score(baseScore)
                .feedback("Câu trả lời thể hiện tư duy tốt, đã nêu được các từ khóa chuyên môn quan trọng: " + String.join(", ", matchedTech))
                .suggestedAnswer("Để đạt điểm tối đa, bạn nên cấu trúc câu trả lời theo chuẩn STAR (Tình huống -> Nhiệm vụ -> Hành động -> Kết quả đạt được).")
                .followUpQuestion(followUp)
                .hasFollowUp(followUp != null)
                .build();
    }

    private InterviewReportResult generateFinalReportFallback(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        float avgAnswerScore = 75.0f;
        if (logs != null && !logs.isEmpty()) {
            double sum = logs.stream().mapToDouble(l -> l.getScore() != null ? l.getScore() : 70.0).sum();
            avgAnswerScore = (float) (sum / logs.size());
        }

        boolean isTextMode = focusScore <= 0.01f && attireScore <= 0.01f;

        float techScore = Math.min(avgAnswerScore + 2.0f, 100.0f);
        float probScore = Math.min(avgAnswerScore - 3.0f, 100.0f);
        float commScore = Math.min(avgAnswerScore + 1.0f, 100.0f);
        float confScore = isTextMode
                ? (0.5f * techScore) + (0.5f * commScore)
                : (focusScore * 0.5f) + (attireScore * 0.5f);

        float overallScore = isTextMode
                ? (0.40f * techScore) + (0.35f * probScore) + (0.25f * commScore)
                : (0.35f * techScore) + (0.25f * probScore) + (0.20f * commScore) + (0.10f * focusScore) + (0.10f * attireScore);

        String recommendation;
        if (overallScore >= 85.0f) recommendation = "STRONG_HIRE";
        else if (overallScore >= 70.0f) recommendation = "HIRE";
        else if (overallScore >= 50.0f) recommendation = "TRAIN_MORE";
        else recommendation = "NO_HIRE";

        List<String> strengths = isTextMode ? List.of(
                "Nắm vững các khái niệm kỹ thuật cốt lõi của vị trí " + position,
                "Tư duy logic, giải thích rõ ràng và có cấu trúc câu chữ kỹ thuật chuẩn mực",
                "Khả năng diễn đạt súc tích, đi thẳng vào trọng tâm bài toán"
        ) : List.of(
                "Nắm vững các khái niệm kỹ thuật cốt lõi của vị trí " + position,
                "Phong thái tự tin, duy trì độ tập trung tốt trong suốt buổi phỏng vấn",
                "Trình bày mạch lạc, có tư duy logic khi phân tích bài toán"
        );

        return InterviewReportResult.builder()
                .overallScore(overallScore)
                .technicalScore(techScore)
                .problemSolvingScore(probScore)
                .communicationScore(commScore)
                .confidenceScore(confScore)
                .recommendation(recommendation)
                .strengths(strengths)
                .weaknesses(List.of(
                        "Cần bổ sung thêm ví dụ định lượng (Metrics & ROI) khi chia sẻ kết quả dự án",
                        "Nên đào sâu thêm về cơ chế chịu tải cao (High Availability) và xử lý phân tán"
                ))
                .overallSummary(isTextMode
                        ? "Ứng viên hoàn thành tốt bài phỏng vấn dạng văn bản cho vị trí " + position + " (" + level + "). Khả năng trình bày logic, cấu trúc câu chữ kỹ thuật chuẩn mực."
                        : "Ứng viên đáp ứng tốt yêu cầu tuyển dụng cho vị trí " + position + " cấp bậc " + level + ". Thể hiện nền tảng chuyên môn vững vàng, khả năng tiếp thu và thích nghi nhanh.")
                .starBreakdown(List.of(
                        "Situation: Nêu rõ bối cảnh và bài toán kỹ thuật cần giải quyết.",
                        "Task: Xác định chính xác trọng tâm công việc và trách nhiệm được giao.",
                        "Action: Áp dụng công nghệ hợp lý, giải thích rõ lý do lựa chọn giải pháp.",
                        "Result: Cần bổ sung thêm số liệu cụ thể về hiệu năng sau khi triển khai."
                ))
                .actionPlan(List.of(
                        "Bước 1: Ôn luyện thẻ Flashcard về Kiến trúc hệ thống và Tối ưu Database",
                        "Bước 2: Hoàn thành 2 bài thi Quiz chuyên sâu để củng cố các câu hỏi bẫy kỹ thuật",
                        "Bước 3: Luyện tập trả lời súc tích theo mô hình STAR trước khi phỏng vấn thực tế"
                ))
                .build();
    }

    private JsonNode parseJsonSafely(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            String clean = raw.trim();
            int start = clean.indexOf('{');
            int end = clean.lastIndexOf('}');
            if (start >= 0 && end > start) {
                clean = clean.substring(start, end + 1);
            }
            return objectMapper.readTree(clean);
        } catch (Exception e) {
            log.debug(">>> Không thể parse JSON từ AI output: {}", e.getMessage());
            return null;
        }
    }

    private List<String> extractStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node != null && node.isArray()) {
            for (JsonNode item : node) {
                if (item.isTextual()) list.add(item.asText());
            }
        }
        return list;
    }
}
