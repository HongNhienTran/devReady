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
import java.util.concurrent.*;

@Slf4j
@Service
public class InterviewAiEngineImpl implements InterviewAiEngine {

    private final ChatModel chatModel;
    private final com.devready.ai.service.AiService aiService;
    private final ObjectMapper objectMapper;

    @Autowired
    public InterviewAiEngineImpl(@Autowired(required = false) ChatModel chatModel,
                                 @Autowired(required = false) com.devready.ai.service.AiService aiService,
                                 ObjectMapper objectMapper) {
        this.chatModel = chatModel;
        this.aiService = aiService;
        this.objectMapper = objectMapper;
    }

    public InterviewAiEngineImpl(ChatModel chatModel, ObjectMapper objectMapper) {
        this(chatModel, null, objectMapper);
    }

    private String callLlmContent(String systemPrompt, String userPrompt) {
        // 1. Ưu tiên AiService (gọi Gemini Cloud API nếu có GEMINI_API_KEY)
        if (aiService != null && aiService.isAvailable()) {
            try {
                String result = aiService.generateContent(systemPrompt, userPrompt);
                if (result != null && !result.isBlank()) {
                    return result;
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewAiEngine] AiService (Gemini) gặp lỗi: {}. Thử ChatModel...", e.getMessage());
            }
        }

        // 2. Dự phòng sang Spring AI ChatModel (Ollama)
        if (chatModel != null) {
            Prompt prompt = new Prompt(List.of(
                    new SystemMessage(systemPrompt),
                    new UserMessage(userPrompt)
            ));
            return chatModel.call(prompt).getResult().getOutput().getContent();
        }

        throw new IllegalStateException("Không có mô hình AI LLM nào khả dụng.");
    }

    @Override
    public List<GeneratedQuestionDto> generateInitialQuestions(String position, String level, String topic, String cvSkills) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String top = topic != null && !topic.isBlank() ? topic : "HTML/CSS & Frontend Basics";
        String skills = cvSkills != null && !cvSkills.isBlank() ? cvSkills : "HTML, CSS, JavaScript, React";

        try {
            String promptText = String.format(InterviewPromptTemplates.GENERATE_INITIAL_QUESTIONS_PROMPT, pos, lvl, top, skills);
            CompletableFuture<String> future = CompletableFuture.supplyAsync(() ->
                    callLlmContent(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT, promptText)
            );
            String rawResponse = future.get(5, TimeUnit.SECONDS);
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
        } catch (TimeoutException te) {
            log.info(">>> [InterviewAiEngine] LLM quá 5s khi tạo câu hỏi ban đầu, tự động dùng Expert Blueprint.");
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM generateInitialQuestions gặp sự cố, chuyển sang Expert Fallback: {}", e.getMessage());
        }

        return getFallbackInitialQuestions(pos, lvl, skills);
    }

    @Override
    public AnswerEvaluationResult evaluateAnswer(String position, String level, String questionText, String answerText, boolean isFollowUp,
                                                 String groundTruthSummary, String groundTruthDetail, String groundTruthCode) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String ans = answerText != null && !answerText.isBlank() ? answerText.trim() : "Không có câu trả lời / im lặng";

        // Tính số từ thực tế của câu trả lời
        int wordCount = ans.split("\\s+").length;

        try {
            String promptText;
            if (groundTruthDetail != null && !groundTruthDetail.isBlank()) {
                String safeGroundTruth = groundTruthSummary != null && !groundTruthSummary.isBlank()
                        ? groundTruthSummary
                        : groundTruthDetail;
                if (safeGroundTruth.length() > 500) {
                    safeGroundTruth = safeGroundTruth.substring(0, 500) + "...";
                }
                promptText = String.format(InterviewPromptTemplates.EVALUATE_ANSWER_WITH_GROUND_TRUTH_PROMPT,
                        pos, lvl, questionText, ans, isFollowUp ? "Câu hỏi phụ (Follow-up)" : "Câu hỏi chính",
                        safeGroundTruth);
            } else {
                promptText = String.format(InterviewPromptTemplates.EVALUATE_ANSWER_PROMPT, pos, lvl, questionText, ans, isFollowUp ? "Câu hỏi phụ (Follow-up)" : "Câu hỏi chính");
            }

            CompletableFuture<String> future = CompletableFuture.supplyAsync(() ->
                    callLlmContent(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT, promptText)
            );
            String rawResponse = future.get(6, TimeUnit.SECONDS);
            JsonNode root = parseJsonSafely(rawResponse);
            if (root != null) {
                float rawScore = (float) root.path("score").asDouble(-1.0);
                if (rawScore >= 0.0f) {
                    float finalScore = rawScore;

                    // Chốt chặn kiểm soát nghiêm ngặt: Phạt câu trả lời quá ngắn / cụt ngủn
                    if (wordCount < 8 && finalScore > 35.0f) {
                        finalScore = 25.0f;
                    } else if (wordCount < 18 && finalScore > 48.0f) {
                        finalScore = 40.0f;
                    } else if (wordCount < 30 && finalScore > 65.0f) {
                        finalScore = 58.0f;
                    }

                    String feedback = root.path("feedback").asText("Ứng viên trả lời rành mạch, có hiểu biết về chủ đề.");
                    String suggestedAnswer = groundTruthDetail != null && !groundTruthDetail.isBlank()
                            ? groundTruthDetail
                            : root.path("suggestedAnswer").asText("Nên nêu rõ nguyên lý hoạt động và ví dụ thực tế.");
                    String followUp = root.hasNonNull("followUpQuestion") && !root.get("followUpQuestion").asText().isBlank()
                            ? root.get("followUpQuestion").asText() : null;

                    // Chốt chặn quy chế rẽ nhánh câu hỏi:
                    if (!isFollowUp) {
                        // Câu kỹ thuật nền tảng: Chỉ kích hoạt câu hỏi nâng cao khi điểm >= 85
                        if (finalScore < 85.0f) {
                            followUp = null;
                        }
                    } else {
                        // Câu hỏi nâng cao: Nếu điểm < 70 thì dừng hỏi nâng cao để quay về câu kỹ thuật nền tảng
                        if (finalScore < 70.0f) {
                            followUp = null;
                        }
                    }

                    return AnswerEvaluationResult.builder()
                            .score(finalScore)
                            .feedback(feedback)
                            .suggestedAnswer(suggestedAnswer)
                            .followUpQuestion(followUp)
                            .hasFollowUp(followUp != null && !followUp.isBlank())
                            .build();
                }
            }
        } catch (TimeoutException te) {
            log.info(">>> [InterviewAiEngine] LLM quá 6s khi chấm câu trả lời, tự động kích hoạt Expert Fallback tức thì.");
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM evaluateAnswer gặp sự cố, chuyển sang Expert Fallback: {}", e.getMessage());
        }

        return evaluateAnswerFallback(pos, lvl, questionText, ans, isFollowUp, groundTruthSummary, groundTruthDetail);
    }

    @Override
    public InterviewReportResult generateFinalReport(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";

        float techSum = 0; int techCount = 0;
        float probSum = 0; int probCount = 0;
        float commSum = 0; int commCount = 0;
        int answeredCount = 0;

        if (logs != null && !logs.isEmpty()) {
            for (InterviewLogEntry l : logs) {
                float s = l.getScore() != null ? l.getScore() : 0.0f;
                boolean isAnswered = l.getAnswerText() != null
                        && !l.getAnswerText().isBlank()
                        && !l.getAnswerText().equalsIgnoreCase("Chưa trả lời")
                        && !l.getAnswerText().equalsIgnoreCase("Chưa nhận được câu trả lời từ ứng viên.");
                if (isAnswered) {
                    answeredCount++;
                }
                String type = l.getQuestionType() != null ? l.getQuestionType().toUpperCase() : "";
                if (type.contains("SITUATIONAL")) {
                    probSum += s;
                    probCount++;
                } else if (type.contains("BEHAVIORAL")) {
                    commSum += s;
                    commCount++;
                } else {
                    techSum += s;
                    techCount++;
                }
            }
        }

        // Chốt chặn tuyệt đối: Nếu ứng viên chưa trả lời bất kỳ câu nào -> 0 điểm và NO_HIRE
        if (answeredCount == 0) {
            return InterviewReportResult.builder()
                    .overallScore(0.0f)
                    .technicalScore(0.0f)
                    .problemSolvingScore(0.0f)
                    .communicationScore(0.0f)
                    .confidenceScore(0.0f)
                    .recommendation("NO_HIRE")
                    .overallSummary("Ứng viên chưa hoàn thành các câu hỏi trong phiên phỏng vấn. Bạn cần luyện tập và trả lời đầy đủ các câu hỏi để hệ thống đánh giá năng lực chính xác.")
                    .strengths(List.of("Đã chủ động tham gia phòng phỏng vấn"))
                    .weaknesses(List.of("Chưa trả lời các câu hỏi kỹ thuật và tình huống", "Bỏ qua các câu hỏi phỏng vấn"))
                    .starBreakdown(List.of(
                            "Situation: Đã tạo phiên phỏng vấn cho vị trí " + pos + " (" + lvl + ").",
                            "Task: Cần giải quyết các bài toán phỏng vấn chuyên môn và tình huống.",
                            "Action: Ứng viên chưa thực hiện trả lời các câu hỏi đã giao.",
                            "Result: 0/100 điểm - Không đạt yêu cầu tuyển dụng do chưa hoàn thành nội dung phỏng vấn."
                    ))
                    .actionPlan(List.of(
                            "Bắt đầu lại phiên phỏng vấn và trả lời đầy đủ từng câu hỏi",
                            "Ôn tập lại các kiến thức trọng tâm của vị trí " + pos,
                            "Luyện tập trả lời theo cấu trúc STAR trước khi phỏng vấn chính thức"
                    ))
                    .build();
        }

        // Điểm thực tế chuẩn xác được tính toán toán học từ logs
        float realTech = techCount > 0 ? Math.round((techSum / techCount) * 10.0f) / 10.0f : 0.0f;
        float realProb = probCount > 0 ? Math.round((probSum / probCount) * 10.0f) / 10.0f : 0.0f;
        float realComm = commCount > 0 ? Math.round((commSum / commCount) * 10.0f) / 10.0f : 0.0f;

        try {
            String logsJson = objectMapper.writeValueAsString(logs);
            String promptText = String.format(InterviewPromptTemplates.GENERATE_FINAL_REPORT_PROMPT, pos, lvl, focusScore, attireScore, logsJson);
            String rawResponse = callLlmContent(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT, promptText);
            JsonNode root = parseJsonSafely(rawResponse);
            if (root != null) {
                // Ép buộc dùng điểm số toán học thực tế từ logs, AI chỉ đóng góp nhận xét văn bản
                float tech = realTech;
                float prob = realProb;
                float comm = realComm;
                float conf = (float) root.path("confidenceScore").asDouble(realComm);

                // Tính toán trung bình có trọng số cụ thể và minh bạch cho overallScore
                float weightedOverall;
                if (focusScore > 0.0f || attireScore > 0.0f) {
                    weightedOverall = tech * 0.40f + prob * 0.25f + comm * 0.20f + ((focusScore + attireScore) / 2.0f) * 0.15f;
                } else {
                    weightedOverall = tech * 0.50f + prob * 0.30f + comm * 0.20f;
                }
                float overall = Math.round(weightedOverall * 10.0f) / 10.0f;

                String rec;
                if (tech < 35.0f || overall < 45.0f) {
                    rec = "NO_HIRE";
                } else if (overall < 65.0f) {
                    rec = "TRAIN_MORE";
                } else if (overall < 80.0f) {
                    rec = "HIRE";
                } else {
                    rec = "STRONG_HIRE";
                }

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

        return generateFinalReportFallback(pos, lvl, logs, focusScore, attireScore);
    }

    @Override
    public List<GeneratedQuestionDto> generateScenarioAndBehavioralQuestions(
            String position,
            String level,
            List<String> techStacks,
            List<String> detectedProjects
    ) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String techStr = (techStacks != null && !techStacks.isEmpty())
                ? String.join(", ", techStacks.subList(0, Math.min(4, techStacks.size())))
                : "các công nghệ chuyên môn";
        String projStr = (detectedProjects != null && !detectedProjects.isEmpty())
                ? String.join(", ", detectedProjects)
                : "dự án thực tế của ứng viên";

        try {
            String promptText = String.format(InterviewPromptTemplates.GENERATE_SCENARIO_BEHAVIORAL_PROMPT,
                    pos, lvl, techStr, projStr, pos, pos);
            CompletableFuture<String> future = CompletableFuture.supplyAsync(() ->
                    callLlmContent(InterviewPromptTemplates.INTERVIEWER_SYSTEM_PROMPT, promptText)
            );
            String rawResponse = future.get(5, TimeUnit.SECONDS);
            JsonNode root = parseJsonSafely(rawResponse);
            if (root != null && root.has("questions") && root.get("questions").isArray()) {
                List<GeneratedQuestionDto> result = new ArrayList<>();
                for (JsonNode qNode : root.get("questions")) {
                    result.add(GeneratedQuestionDto.builder()
                            .orderIndex(qNode.path("orderIndex").asInt(result.size() + 1))
                            .content(qNode.path("content").asText())
                            .questionType(qNode.path("questionType").asText("SITUATIONAL"))
                            .category(qNode.path("category").asText("Tình huống & Kỹ năng mềm"))
                            .expectedKeywords(qNode.path("expectedKeywords").asText())
                            .build());
                }
                if (result.size() >= 2) {
                    return result;
                }
            }
        } catch (TimeoutException te) {
            log.info(">>> [InterviewAiEngine] LLM quá 5s khi tạo câu hỏi tình huống, tự động dùng Expert Blueprint.");
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM generateScenarioAndBehavioralQuestions gặp sự cố, chuyển sang Expert Fallback: {}", e.getMessage());
        }

        return getFallbackScenarioAndBehavioralQuestions(pos, lvl, techStacks, detectedProjects);
    }

    private List<GeneratedQuestionDto> getFallbackScenarioAndBehavioralQuestions(
            String position,
            String level,
            List<String> techStacks,
            List<String> detectedProjects
    ) {
        String p = position != null ? position.toUpperCase() : "FRONTEND";
        String projectContext = (detectedProjects != null && !detectedProjects.isEmpty())
                ? String.format("dự án '%s'", detectedProjects.get(0))
                : "dự án thực tế";
        String stackContext = (techStacks != null && !techStacks.isEmpty())
                ? String.join(", ", techStacks.subList(0, Math.min(3, techStacks.size())))
                : "công nghệ chính";

        String situationalContent;
        String situationalCat;
        String situationalKeywords;

        String behavioralContent;
        String behavioralCat;
        String behavioralKeywords;

        if (p.contains("BACKEND")) {
            situationalContent = String.format(
                    "Trong quá trình vận hành hệ thống backend (%s) cho %s, khi lượng truy cập tăng vọt khiến Database Connection Pool bị cạn kiệt, các request bị nghẽn (timeout) và xuất hiện slow queries làm CPU database chạm ngưỡng 100%%, bạn sẽ tiến hành các bước điều tra và áp dụng giải pháp kiến trúc gì để xử lý sự cố này?",
                    stackContext, projectContext
            );
            situationalCat = "Xử lý sự cố Database & Tắc nghẽn Connection Pool";
            situationalKeywords = "connection pool, HikariCP, slow query, indexing, caching, Redis, read-replica, rate limiting";

            behavioralContent = String.format(
                    "Trong quá trình phát triển %s, hãy chia sẻ một tình huống bạn gặp bất đồng quan điểm kỹ thuật với thành viên trong nhóm (hoặc với team Frontend về cấu trúc REST API/Database Schema). Bạn đã lắng nghe, trao đổi và cùng team đi đến giải pháp thống nhất theo mô hình STAR như thế nào?",
                    projectContext
            );
            behavioralCat = "Làm việc nhóm & Xử lý bất đồng API/Schema (STAR)";
            behavioralKeywords = "STAR, trao đổi, tôn trọng, giải pháp tối ưu, API contract, kết quả";
        } else if (p.contains("MOBILE")) {
            situationalContent = String.format(
                    "Khi phát triển ứng dụng di động (%s) cho %s, người dùng phản ánh ứng dụng bị giật lag, tụt khung hình (frame drop) khi cuộn danh sách dài và thi thoảng bị hệ điều hành tắt đột ngột (crash do Out of Memory). Bạn sẽ dùng công cụ gì (Profiler/DevTools) và áp dụng giải pháp nào để tối ưu hiệu năng và tránh rò rỉ bộ nhớ?",
                    stackContext, projectContext
            );
            situationalCat = "Tối ưu hiệu năng Mobile & Xử lý rò rỉ bộ nhớ";
            situationalKeywords = "profiler, memory leak, flatlist optimization, lazy load, recycle view, FPS";

            behavioralContent = String.format(
                    "Hãy chia sẻ một tình huống khi bạn phối hợp làm việc nhóm trong %s: Khi deadline phát hành app đến gần nhưng phía Backend thay đổi cấu trúc dữ liệu hoặc API bị chậm, bạn đã chủ động phối hợp với team giải quyết trở ngại này theo mô hình STAR ra sao?",
                    projectContext
            );
            behavioralCat = "Phối hợp liên phòng ban & Xử lý Deadline Mobile (STAR)";
            behavioralKeywords = "STAR, giao tiếp, mock data, fallback UI, offline mode, kết quả";
        } else if (p.contains("DEVOPS") || p.contains("CLOUD")) {
            situationalContent = String.format(
                    "Trong môi trường triển khai của %s, khi một dịch vụ trọng yếu chạy trên cụm Kubernetes liên tục rơi vào trạng thái CrashLoopBackOff hoặc bị OOMKilled ngay sau khi deploy bản cập nhật mới, quy trình cô lập nguyên nhân (troubleshooting) và rollback an toàn của bạn diễn ra như thế nào?",
                    projectContext
            );
            situationalCat = "Xử lý sự cố Cluster & Container CrashLoopBackOff";
            situationalKeywords = "kubectl logs, describe pod, OOMKilled, resource limits, rollback, canary";

            behavioralContent = "Hãy kể về một tình huống bạn phải phối hợp giữa đội ngũ Lập trình (Dev) và Vận hành (Ops) để giải quyết một sự cố production khẩn cấp. Bạn đã giữ bình tĩnh và điều phối giải quyết theo mô hình STAR như thế nào?";
            behavioralCat = "Phối hợp Dev-Ops & Ứng phó sự cố Production (STAR)";
            behavioralKeywords = "STAR, bình tĩnh, post-mortem, thông tin thông suốt, khắc phục";
        } else if (p.contains("AI") || p.contains("DATA")) {
            situationalContent = String.format(
                    "Khi đưa mô hình trong %s (%s) lên môi trường production phục vụ người dùng thực tế, thời gian phản hồi (latency) của mô hình bị cao đột biến và đôi khi gặp lỗi CUDA Out Of Memory. Bạn sẽ dùng các kỹ thuật gì (quantization, batching, caching, asynchronous processing) để khắc phục?",
                    projectContext, stackContext
            );
            situationalCat = "Tối ưu thời gian suy luận AI & Xử lý CUDA OOM";
            situationalKeywords = "quantization, batching, ONNX, TensorRT, caching, GPU memory, latency";

            behavioralContent = "Trong dự án AI, khi có sự mâu thuẫn giữa yêu cầu nghiệp vụ của Product Owner (cần mô hình chạy cực nhanh) và độ chính xác của mô hình, bạn đã trao đổi, giải thích và dung hòa bài toán đánh đổi (trade-off) này theo mô hình STAR ra sao?";
            behavioralCat = "Thuyết phục đánh đổi kỹ thuật & Làm việc nhóm (STAR)";
            behavioralKeywords = "STAR, trade-off, số liệu trực quan, thống nhất mục tiêu, kết quả";
        } else {
            // Mặc định FRONTEND_DEVELOPER hoặc FULLSTACK
            situationalContent = String.format(
                    "Trong quá trình phát triển giao diện (%s) cho %s, người dùng phản ánh trang web bị giật lag, các component bị re-render vô tận khi tương tác với dữ liệu lớn, đồng thời layout bị vỡ (Layout Shift - CLS) trên trình duyệt di động. Bạn sẽ dùng Chrome DevTools/Profiler và những giải pháp kỹ thuật nào để cô lập và xử lý triệt để?",
                    stackContext, projectContext
            );
            situationalCat = "Xử lý giật lag giao diện & Layout Shift (CLS)";
            situationalKeywords = "DevTools, Profiler, re-render, memoization, CLS, memory leak, cleanup";

            behavioralContent = String.format(
                    "Trong quá trình xây dựng %s, hãy chia sẻ một tình huống bạn có sự bất đồng quan điểm với UI/UX Designer (về tính khả thi kỹ thuật của thiết kế) hoặc với Backend Developer (về định dạng dữ liệu trả về). Bạn đã trao đổi, tiếp nhận phản hồi và giải quyết vấn đề theo mô hình STAR như thế nào?",
                    projectContext
            );
            behavioralCat = "Làm việc nhóm & Phối hợp UI/UX - Backend (STAR)";
            behavioralKeywords = "STAR, lắng nghe, phản biện xây dựng, prototype, hài hòa trải nghiệm";
        }

        return List.of(
                GeneratedQuestionDto.builder()
                        .orderIndex(1)
                        .content(situationalContent)
                        .questionType("SITUATIONAL")
                        .category(situationalCat)
                        .expectedKeywords(situationalKeywords)
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(2)
                        .content(behavioralContent)
                        .questionType("BEHAVIORAL")
                        .category(behavioralCat)
                        .expectedKeywords(behavioralKeywords)
                        .build()
        );
    }

    private List<GeneratedQuestionDto> getFallbackInitialQuestions(String position, String level, String skills) {
        String p = position != null ? position.toUpperCase() : "FRONTEND";
        List<String> techList = (skills != null && !skills.isBlank()) ? List.of(skills.split("[,; ]+")) : List.of();
        List<GeneratedQuestionDto> scenario = getFallbackScenarioAndBehavioralQuestions(position, level, techList, List.of());

        String q2Content = "Cascade và Specificity trong CSS hoạt động như thế nào? Thứ tự ưu tiên giữa @layer và ID selector ra sao?";
        String q2Cat = "CSS & HTML Core";
        String q2Key = "Cascade, Specificity, @layer, !important, inline styles";

        String q3Content = "Sự khác biệt giữa các đơn vị px, em, rem, % và dvh/vh trong thiết kế giao diện Responsive là gì?";
        String q3Cat = "CSS Responsive";
        String q3Key = "rem, em, px, dvh, viewport, typography";

        if (p.contains("BACKEND")) {
            q2Content = "Cơ chế quản lý Transaction (@Transactional trong Spring hoặc ACID trong Database) hoạt động ra sao và các cấp độ Isolation Level giải quyết vấn đề gì?";
            q2Cat = "Database Transaction & ACID";
            q2Key = "ACID, Transaction, Isolation level, Dirty Read, Repeatable Read";

            q3Content = "Khi thiết kế hệ thống RESTful API, bạn phân biệt sự khác nhau giữa Idempotent method (PUT, DELETE) và Non-idempotent (POST) như thế nào?";
            q3Cat = "RESTful API Architecture";
            q3Key = "Idempotent, POST, PUT, DELETE, Stateless, Status Code";
        } else if (p.contains("MOBILE")) {
            q2Content = "Vòng đời (Lifecycle) của một màn hình trong ứng dụng di động diễn ra như thế nào và cách bạn giải phóng tài nguyên khi màn hình unmount?";
            q2Cat = "Mobile Component Lifecycle";
            q2Key = "Lifecycle, Mount, Unmount, Dispose, Cleanup, Background";

            q3Content = "Bạn tổ chức quản lý State (Trạng thái) trong ứng dụng di động như thế nào để đảm bảo code rõ ràng và hiệu năng render mượt mà?";
            q3Cat = "Mobile State Management";
            q3Key = "State Management, Provider, Redux, BLoC, Context, Re-render";
        }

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
                        .content(q2Content)
                        .questionType("TECHNICAL")
                        .category(q2Cat)
                        .expectedKeywords(q2Key)
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(3)
                        .content(q3Content)
                        .questionType("TECHNICAL")
                        .category(q3Cat)
                        .expectedKeywords(q3Key)
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(4)
                        .content(scenario.get(0).getContent())
                        .questionType("SITUATIONAL")
                        .category(scenario.get(0).getCategory())
                        .expectedKeywords(scenario.get(0).getExpectedKeywords())
                        .build(),
                GeneratedQuestionDto.builder()
                        .orderIndex(5)
                        .content(scenario.get(1).getContent())
                        .questionType("BEHAVIORAL")
                        .category(scenario.get(1).getCategory())
                        .expectedKeywords(scenario.get(1).getExpectedKeywords())
                        .build()
        );
    }

    private AnswerEvaluationResult evaluateAnswerFallback(String position, String level, String questionText, String answerText, boolean isFollowUp,
                                                          String groundTruthSummary, String groundTruthDetail) {
        String ans = answerText != null ? answerText.trim() : "";
        String lowerAns = ans.toLowerCase();
        boolean isFresher = level != null && !level.equalsIgnoreCase("INTERN");

        // 1. Kiểm tra câu trả lời không biết / bỏ qua / rỗng
        if (ans.isBlank() || ans.length() < 8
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
                    .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail : "Nên chuẩn bị kỹ các khái niệm cốt lõi cho vị trí " + position + " (" + level + ").")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        // 2. Đếm số từ thực tế của câu trả lời
        String[] words = ans.split("\\s+");
        int wordCount = words.length;

        // Phạt nặng câu trả lời quá cụt ngủn (< 6 từ)
        if (wordCount < 6) {
            float shortScore = isFresher ? 20.0f : 25.0f;
            return AnswerEvaluationResult.builder()
                    .score(shortScore)
                    .feedback("Câu trả lời quá cụt ngủn (dưới 6 từ). Bạn chỉ nêu được tên gọi mà chưa giải thích bản chất, nguyên lý hoạt động hay cách áp dụng thực tế.")
                    .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail : "Nên giải thích rõ cơ chế và ví dụ thực tế.")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        // Phạt câu trả lời quá ngắn (< 16 từ, chỉ khoảng 1 câu đơn giản)
        if (wordCount < 16) {
            float shortScore = isFresher ? 32.0f : 40.0f;
            return AnswerEvaluationResult.builder()
                    .score(shortScore)
                    .feedback("Câu trả lời quá ngắn và sơ sài (chỉ khoảng 1 câu). Để đạt điểm khá, bạn cần phân tích sâu hơn về cơ chế hoạt động và cách thức áp dụng vào dự án thực tế.")
                    .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail : "Nên giải thích rõ cơ chế và ví dụ thực tế.")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        // 3. Đối soát từ khóa kỹ thuật với Đáp án chuẩn (Barem Matching)
        String combinedBareme = ((groundTruthSummary != null ? groundTruthSummary : "") + " " +
                                 (groundTruthDetail != null ? groundTruthDetail : "")).toLowerCase();
        if (combinedBareme.isBlank() && questionText != null) {
            combinedBareme = questionText.toLowerCase();
        }

        int matchedKeywordCount = 0;
        Set<String> stopWords = Set.of(
                "là", "và", "của", "cho", "trong", "được", "khi", "này", "các", "những",
                "một", "với", "để", "thì", "mà", "có", "sẽ", "phải", "nên", "sau", "trước",
                "vào", "ra", "bởi", "lại", "rất", "nhiều", "hơn", "như", "nào", "gì", "đó",
                "bạn", "thế", "làm", "sao", "tôi", "em", "ạ",
                "the", "and", "for", "with", "this", "that", "from", "are", "can", "how"
        );

        if (!combinedBareme.isBlank()) {
            String[] rawTokens = combinedBareme.replaceAll("[^a-zA-Z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\\s#+.]", " ").split("\\s+");
            Set<String> keyTokens = new HashSet<>();
            for (String t : rawTokens) {
                String clean = t.trim();
                if (clean.length() >= 3 && !stopWords.contains(clean)) {
                    keyTokens.add(clean);
                }
            }

            for (String kt : keyTokens) {
                if (lowerAns.contains(kt)) {
                    matchedKeywordCount++;
                }
            }
        }

        // Tự động nhận diện các thuật ngữ công nghệ quan trọng (tech stack keywords)
        List<String> coreTechKeywords = List.of("redis", "cache", "database", "sql", "query", "index", "api", "rest", "docker", "spring", "react", "hook", "component", "state", "async", "await", "promise");
        for (String ctk : coreTechKeywords) {
            if (lowerAns.contains(ctk) && (groundTruthDetail == null || groundTruthDetail.isBlank() || combinedBareme.contains(ctk))) {
                matchedKeywordCount++;
            }
        }

        float score;
        String feedback;
        String followUp = null;

        // Phân loại điểm số dựa trên độ khớp từ khóa và độ dài phân tích
        if (matchedKeywordCount >= 5 && wordCount >= 50) {
            score = isFresher ? 88.0f : 92.0f;
            feedback = "Câu trả lời rất xuất sắc, làm chủ kiến thức, lập luận mạch lạc, có chiều sâu kỹ thuật và bao quát được các lưu ý chuyên môn.";
        } else if (matchedKeywordCount >= 3 && wordCount >= 35) {
            score = isFresher ? 75.0f : 82.0f;
            feedback = "Ứng viên đã trả lời khá tốt, bám sát các ý chính của barem câu hỏi. Cần bổ sung ví dụ thực tế chuyên sâu để đạt điểm tối đa.";
        } else if (matchedKeywordCount == 0 && wordCount < 30) {
            score = isFresher ? 28.0f : 35.0f;
            feedback = "Câu trả lời chưa đúng trọng tâm hoặc thiếu hoàn toàn các thuật ngữ kỹ thuật cốt lõi của chủ đề.";
        } else if (matchedKeywordCount <= 1 && wordCount < 30) {
            score = isFresher ? 42.0f : 50.0f;
            feedback = "Ứng viên chỉ mới nêu được một phần ý khái quát, câu trả lời còn ngắn và chưa đi vào bản chất kỹ thuật.";
        } else if (matchedKeywordCount <= 2 && wordCount < 45) {
            score = isFresher ? 58.0f : 65.0f;
            feedback = "Ứng viên trả lời đúng định hướng cơ bản. Tuy nhiên bạn cần phân tích sâu hơn về nguyên lý hoạt động bên dưới và các trường hợp lỗi thường gặp.";
        } else {
            // Mức trung bình
            score = isFresher ? 60.0f : 70.0f;
            feedback = "Ứng viên nắm được nội dung cơ bản nhưng phần trình bày còn cần thêm ví dụ minh họa và phân tích các trường hợp biên.";
        }

        // Kích hoạt hỏi xoáy đào sâu (Dynamic Follow-up) theo quy chế ngưỡng điểm
        if (!isFollowUp) {
            // Câu kỹ thuật nền tảng: Chỉ chuyển sang câu hỏi nâng cao khi điểm >= 85.0f
            if (score >= 85.0f) {
                if (lowerAns.contains("redis")) {
                    followUp = "Bạn xử lý vấn đề Cache Avalanche và Cache Breakdown trong Redis ở quy mô lớn như thế nào?";
                } else if (lowerAns.contains("sql") || lowerAns.contains("database")) {
                    followUp = "Trong hệ cơ sở dữ liệu phân tán, bạn giải quyết bài toán Deadlock và Race Condition khi nhiều giao dịch ghi đồng thời ra sao?";
                } else {
                    followUp = isFresher
                            ? "Rất tốt! Bạn có thể chia sẻ một bài học kinh nghiệm hoặc cách bạn debug khi gặp sự cố hiệu năng với vấn đề này trong dự án không?"
                            : "Rất tốt! Vậy trong trường hợp hệ thống chịu tải cao và gặp giới hạn tài nguyên bộ nhớ/CPU, bạn sẽ tối ưu hóa vấn đề này như thế nào?";
                }
            }
        } else {
            // Câu hỏi nâng cao: Nếu trả lời >= 70.0f tốt thì có thể hỏi sâu tiếp, còn < 70.0f thì dừng để quay về câu nền tảng
            if (score >= 70.0f && wordCount >= 35) {
                followUp = "Bạn có thể phân tích thêm một trường hợp lỗi biên (edge case) phức tạp mà bạn từng xử lý với kiến trúc này không?";
            } else {
                followUp = null;
            }
        }

        return AnswerEvaluationResult.builder()
                .score(score)
                .feedback(feedback)
                .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail : "Câu trả lời tối ưu nên giải thích rõ nguyên lý hoạt động, cách ứng dụng trong dự án và các trường hợp lỗi thường gặp.")
                .followUpQuestion(followUp)
                .hasFollowUp(followUp != null)
                .build();
    }

    private InterviewReportResult generateFinalReportFallback(String position, String level, List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        float techSum = 0;
        int techCount = 0;

        float probSum = 0;
        int probCount = 0;

        float commSum = 0;
        int commCount = 0;

        float totalScore = 0;

        if (logs != null && !logs.isEmpty()) {
            for (InterviewLogEntry l : logs) {
                float s = l.getScore() != null ? l.getScore() : 0.0f;
                totalScore += s;
                String type = l.getQuestionType() != null ? l.getQuestionType().toUpperCase() : "";

                if (type.contains("SITUATIONAL")) {
                    probSum += s;
                    probCount++;
                } else if (type.contains("BEHAVIORAL")) {
                    commSum += s;
                    commCount++;
                } else {
                    techSum += s;
                    techCount++;
                }
            }
        }

        float generalAvg = (logs != null && !logs.isEmpty()) ? (totalScore / logs.size()) : 0.0f;

        float technicalScore = techCount > 0 ? (techSum / techCount) : generalAvg;
        float problemSolvingScore = probCount > 0 ? (probSum / probCount) : Math.max(0.0f, technicalScore - 5.0f);
        float communicationScore;
        if (commCount > 0) {
            communicationScore = (commSum / commCount);
        } else {
            communicationScore = technicalScore >= 50.0f ? Math.min(100.0f, technicalScore + 3.0f) : technicalScore;
        }

        technicalScore = Math.round(technicalScore * 10.0f) / 10.0f;
        problemSolvingScore = Math.round(problemSolvingScore * 10.0f) / 10.0f;
        communicationScore = Math.round(communicationScore * 10.0f) / 10.0f;

        // Tính điểm tổng thể có trọng số cụ thể và minh bạch
        float weightedOverall;
        if (focusScore > 0.0f || attireScore > 0.0f) {
            weightedOverall = technicalScore * 0.40f + problemSolvingScore * 0.25f + communicationScore * 0.20f + ((focusScore + attireScore) / 2.0f) * 0.15f;
        } else {
            weightedOverall = technicalScore * 0.50f + problemSolvingScore * 0.30f + communicationScore * 0.20f;
        }
        float overallScore = Math.round(weightedOverall * 10.0f) / 10.0f;

        String rec = overallScore >= 85.0f ? "STRONG_HIRE" : (overallScore >= 70.0f ? "HIRE" : (overallScore >= 50.0f ? "TRAIN_MORE" : "NO_HIRE"));
        String summary = overallScore >= 70.0f
                ? String.format("Ứng viên thể hiện hiểu biết tốt về các kỹ năng cốt lõi cho vị trí %s (%s). Có tinh thần học hỏi cao và phong thái tự tin.", position, level)
                : String.format("Ứng viên còn thiếu sót nhiều kiến thức nền tảng quan trọng cho vị trí %s (%s). Cần dành thời gian ôn tập và bổ sung kiến thức kỹ thuật.", position, level);

        return InterviewReportResult.builder()
                .overallScore(overallScore)
                .technicalScore(technicalScore)
                .problemSolvingScore(problemSolvingScore)
                .communicationScore(communicationScore)
                .confidenceScore(communicationScore)
                .recommendation(rec)
                .overallSummary(summary)
                .strengths(overallScore >= 60.0f ? List.of("Nắm được một số khái niệm cơ bản", "Giao tiếp rõ ràng") : List.of("Thái độ cầu tiến, trung thực"))
                .weaknesses(overallScore < 60.0f ? List.of("Thiếu hụt kiến thức kỹ thuật trọng tâm", "Chưa trả lời được các câu hỏi chuyên môn") : List.of("Cần đào sâu hơn các trường hợp nâng cao"))
                .starBreakdown(List.of(
                        "Situation: Đã ghi nhận các câu hỏi phỏng vấn theo lộ trình.",
                        "Task: Bài toán kỹ thuật thực tế cho cấp độ " + level + ".",
                        "Action: Trả lời đối chiếu với ngân hàng câu hỏi chuẩn.",
                        "Result: Điểm tổng hợp đạt " + overallScore + "/100 (Chuyên môn: " + technicalScore + ", Xử lý tình huống: " + problemSolvingScore + ", Lập luận: " + communicationScore + ")."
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
