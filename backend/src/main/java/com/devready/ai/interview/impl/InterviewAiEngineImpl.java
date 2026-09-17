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
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String top = topic != null && !topic.isBlank() ? topic : "HTML/CSS & Frontend Basics";
        String skills = cvSkills != null && !cvSkills.isBlank() ? cvSkills : "HTML, CSS, JavaScript, React";

        if (chatModel != null) {
            try {
                String promptText = String.format(InterviewPromptTemplates.GENERATE_INITIAL_QUESTIONS_PROMPT, pos, lvl, top, skills);
                Prompt prompt = new Prompt(List.of(
                        new SystemMessage(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT),
                        new UserMessage(promptText)
                ));

                String rawResponse = chatModel.call(prompt).getResult().getOutput().getContent();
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
    public AnswerEvaluationResult evaluateAnswer(String position, String level, String questionText, String answerText, boolean isFollowUp,
                                                 String groundTruthSummary, String groundTruthDetail, String groundTruthCode) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String ans = answerText != null && !answerText.isBlank() ? answerText : "Không có câu trả lời / im lặng";

        if (chatModel != null) {
            try {
                String promptText;
                if (groundTruthDetail != null && !groundTruthDetail.isBlank()) {
                    promptText = String.format(InterviewPromptTemplates.EVALUATE_ANSWER_WITH_GROUND_TRUTH_PROMPT,
                            pos, lvl, questionText, ans, isFollowUp ? "Câu hỏi phụ (Follow-up)" : "Câu hỏi chính",
                            groundTruthSummary != null ? groundTruthSummary : "Nắm vững nguyên lý cốt lõi",
                            groundTruthDetail,
                            groundTruthCode != null ? groundTruthCode : "[]");
                } else {
                    promptText = String.format(InterviewPromptTemplates.EVALUATE_ANSWER_PROMPT, pos, lvl, questionText, ans, isFollowUp ? "Câu hỏi phụ (Follow-up)" : "Câu hỏi chính");
                }

                Prompt prompt = new Prompt(List.of(
                        new SystemMessage(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT),
                        new UserMessage(promptText)
                ));

                String rawResponse = chatModel.call(prompt).getResult().getOutput().getContent();
                JsonNode root = parseJsonSafely(rawResponse);
                if (root != null) {
                    float score = (float) root.path("score").asDouble(75.0);
                    String feedback = root.path("feedback").asText("Ứng viên trả lời rành mạch, có hiểu biết về chủ đề.");
                    String suggestedAnswer = root.path("suggestedAnswer").asText("Nên nêu rõ nguyên lý hoạt động và ví dụ thực tế.");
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

        return evaluateAnswerFallback(pos, lvl, questionText, ans, isFollowUp);
    }

    @Override
    public InterviewReportResult generateFinalReport(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";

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
                            .weaknesses(weaknesses.isEmpty() ? List.of("Cần đào sâu hơn về tối ưu hiệu năng", "Nâng cao tốc độ giải quyết bài toán") : weaknesses)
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

    private List<GeneratedQuestionDto> getFallbackInitialQuestions(String position, String level, String skills) {
        return List.of(
                GeneratedQuestionDto.builder()
                        .orderIndex(1)
                        .content(String.format("Xin chào! Hãy giới thiệu ngắn gọn về bản thân, các dự án và kỹ năng %s nổi bật của bạn.", skills))
                        .questionType("WARM_UP")
                        .category("Giới thiệu bản thân")
                        .expectedKeywords("kinh nghiệm, kỹ năng, dự án, mục tiêu")
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(2)
                        .content("Cascade và Specificity trong CSS hoạt động như thế nào? Thứ tự ưu tiên giữa @layer và ID selector ra sao?")
                        .questionType("TECHNICAL")
                        .category("CSS & HTML Core")
                        .expectedKeywords("Cascade, Specificity, @layer, !important, inline styles")
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(3)
                        .content("Sự khác biệt giữa các đơn vị px, em, rem, % và dvh/vh trong thiết kế giao diện Responsive là gì?")
                        .questionType("TECHNICAL")
                        .category("CSS Responsive")
                        .expectedKeywords("rem, em, px, dvh, viewport, typography")
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(4)
                        .content("Khi một layout trang web bị vỡ hiển thị trên thiết bị di động do bàn phím ảo hoặc thanh địa chỉ trình duyệt, bạn sẽ xử lý như thế nào?")
                        .questionType("SITUATIONAL")
                        .category("Xử lý sự cố layout")
                        .expectedKeywords("dvh, viewport meta tag, flexbox, overflow")
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(5)
                        .content("Bạn hãy chia sẻ một tình huống bạn phải làm việc nhóm và tiếp nhận góp ý (code review) từ đồng nghiệp để tối ưu giao diện.")
                        .questionType("BEHAVIORAL")
                        .category("Hành vi & Làm việc nhóm")
                        .expectedKeywords("STAR, lắng nghe, cải tiến, teamwork")
                        .build()
        );
    }

    private AnswerEvaluationResult evaluateAnswerFallback(String position, String level, String questionText, String answerText, boolean isFollowUp) {
        String ans = answerText != null ? answerText.trim() : "";
        String lowerAns = ans.toLowerCase();
        boolean isFresher = level != null && !level.equalsIgnoreCase("INTERN");

        // Kiểm tra câu trả lời không biết / bỏ qua / quá ngắn
        if (ans.isBlank() || ans.length() < 10
                || lowerAns.contains("không biết")
                || lowerAns.contains("chưa biết")
                || lowerAns.contains("không rõ")
                || lowerAns.contains("chưa học")
                || lowerAns.contains("chưa tìm hiểu")
                || lowerAns.contains("không nhớ")
                || lowerAns.contains("bỏ qua")
                || lowerAns.contains("don't know")
                || lowerAns.contains("dont know")
                || lowerAns.contains("chưa làm")
                || lowerAns.equals("no")
                || lowerAns.equals("k")
                || lowerAns.equals("ko")) {
            return AnswerEvaluationResult.builder()
                    .score(15.0f)
                    .feedback("Ứng viên chưa nắm được khái niệm này. Cần chủ động ôn tập kỹ lý thuyết và thực hành thêm.")
                    .suggestedAnswer("Nên chuẩn bị kỹ các khái niệm cốt lõi cho vị trí " + position + " (" + level + ").")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        // Câu trả lời ngắn, chưa sâu: Phân hóa điểm rõ rệt giữa Intern và Fresher
        if (ans.length() < 35) {
            float shortScore = isFresher ? 35.0f : 45.0f;
            String shortFeedback = isFresher
                    ? "Câu trả lời quá ngắn và sơ sài đối với cấp bậc Fresher. Bạn cần nêu rõ cơ chế vận hành (Under the hood) và cách xử lý trong dự án thực tế."
                    : "Câu trả lời còn khá sơ sài, cần giải thích thêm bản chất và cho ví dụ minh họa cơ bản.";
            return AnswerEvaluationResult.builder()
                    .score(shortScore)
                    .feedback(shortFeedback)
                    .suggestedAnswer("Nên giải thích rõ cơ chế và ví dụ thực tế.")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        // Câu trả lời mức độ trung bình / khá
        float score = isFresher ? 70.0f : 78.0f;
        String feedback = isFresher
                ? "Ứng viên trả lời đúng định hướng cơ bản. Tuy nhiên với cấp bậc Fresher, bạn cần phân tích sâu hơn về cơ chế hoạt động bên dưới và các trường hợp biên (Edge cases)."
                : "Ứng viên đã trả lời bám sát nội dung câu hỏi. Cần bổ sung ví dụ thực tế và giải thích chi tiết hơn các cơ chế cốt lõi.";
        String suggestedAnswer = "Câu trả lời tối ưu nên giải thích rõ nguyên lý hoạt động, cách ứng dụng trong dự án và các trường hợp lỗi thường gặp.";
        String followUp = null;

        if (!isFollowUp && ans.toLowerCase().contains("redis")) {
            followUp = "Bạn xử lý vấn đề Cache Avalanche và Cache Breakdown trong Redis như thế nào?";
        } else if (!isFollowUp && ans.length() > 50) {
            followUp = isFresher
                    ? "Bạn có thể cho một ví dụ thực tế trong dự án về cách bạn tối ưu hiệu năng hoặc xử lý lỗi khi áp dụng khái niệm này không?"
                    : "Bạn có thể cho một ví dụ cụ thể trong dự án thực tế về cách bạn áp dụng khái niệm này không?";
        }

        return AnswerEvaluationResult.builder()
                .score(score)
                .feedback(feedback)
                .suggestedAnswer(suggestedAnswer)
                .followUpQuestion(followUp)
                .hasFollowUp(followUp != null)
                .build();
    }

    private InterviewReportResult generateFinalReportFallback(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        float avgScore = 0.0f;
        if (!logs.isEmpty()) {
            float total = 0;
            for (InterviewLogEntry l : logs) {
                total += l.getScore();
            }
            avgScore = Math.round((total / logs.size()) * 10.0f) / 10.0f;
        }

        String rec = avgScore >= 80.0f ? "STRONG_HIRE" : (avgScore >= 65.0f ? "HIRE" : (avgScore >= 45.0f ? "TRAIN_MORE" : "NO_HIRE"));
        String summary = avgScore >= 65.0f
                ? String.format("Ứng viên thể hiện hiểu biết tốt về các kỹ năng cốt lõi cho vị trí %s (%s). Có tinh thần học hỏi cao và phong thái tự tin.", position, level)
                : String.format("Ứng viên còn thiếu sót nhiều kiến thức nền tảng quan trọng cho vị trí %s (%s). Cần dành thời gian ôn tập và bổ sung kiến thức kỹ thuật.", position, level);

        return InterviewReportResult.builder()
                .overallScore(avgScore)
                .technicalScore(avgScore)
                .problemSolvingScore(Math.max(0.0f, avgScore - 5.0f))
                .communicationScore(Math.max(40.0f, avgScore))
                .confidenceScore(Math.max(40.0f, avgScore))
                .recommendation(rec)
                .overallSummary(summary)
                .strengths(avgScore >= 60.0f ? List.of("Nắm được một số khái niệm cơ bản", "Giao tiếp rõ ràng") : List.of("Thái độ cầu tiến, trung thực"))
                .weaknesses(avgScore < 60.0f ? List.of("Thiếu hụt kiến thức kỹ thuật trọng tâm", "Chưa trả lời được các câu hỏi chuyên môn") : List.of("Cần đào sâu hơn các trường hợp nâng cao"))
                .starBreakdown(List.of(
                        "Situation: Đã ghi nhận các câu hỏi phỏng vấn theo lộ trình.",
                        "Task: Bài toán kỹ thuật thực tế cho cấp độ " + level + ".",
                        "Action: Trả lời đối chiếu với ngân hàng câu hỏi chuẩn.",
                        "Result: Điểm trung bình đạt " + avgScore + "/100."
                ))
                .actionPlan(List.of("Ôn luyện lại toàn bộ bộ câu hỏi phỏng vấn của vị trí " + position, "Làm bài tập Quiz và Flashcards trên hệ thống", "Thực hành giải thích nguyên lý theo cấu trúc STAR"))
                .build();
    }

    private JsonNode parseJsonSafely(String text) {
        if (text == null || text.isBlank()) return null;
        try {
            int start = text.indexOf('{');
            int end = text.lastIndexOf('}');
            if (start >= 0 && end > start) {
                String sub = text.substring(start, end + 1);
                return objectMapper.readTree(sub);
            }
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] Parse JSON lỗi: {}", e.getMessage());
        }
        return null;
    }

    private List<String> extractStringList(JsonNode node) {
        if (node == null || !node.isArray()) return Collections.emptyList();
        List<String> list = new ArrayList<>();
        for (JsonNode n : node) {
            if (n.isTextual()) {
                list.add(n.asText());
            }
        }
        return list;
    }
}
