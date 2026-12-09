package com.devready.ai.interview.impl;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.InterviewPromptTemplates;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.devready.ai.interview.dto.QuestionGenerationContext;
import com.devready.ai.service.AiService;
import com.devready.ai.service.AiTask;
import com.devready.ai.service.AiTool;
import com.devready.common.enums.InterviewModule;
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
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Autowired
    public InterviewAiEngineImpl(@Autowired(required = false) ChatModel chatModel,
            @Autowired(required = false) AiService aiService,
            ObjectMapper objectMapper) {
        this.chatModel = chatModel;
        this.aiService = aiService;
        this.objectMapper = objectMapper;
    }

    public InterviewAiEngineImpl(ChatModel chatModel, ObjectMapper objectMapper) {
        this(chatModel, null, objectMapper);
    }

    private String callLlmContent(AiTask task, String systemPrompt, String userPrompt) {
        return callLlmWithTools(task, systemPrompt, userPrompt, null);
    }

    private String callLlmWithTools(AiTask task, String systemPrompt, String userPrompt, List<AiTool> tools) {
        boolean hasTools = tools != null && !tools.isEmpty();

        // 1. Ưu tiên AiService (hỗ trợ Tool Calling trên Groq / Gemini / Ollama)
        if (aiService != null && aiService.isAvailable()) {
            try {
                log.info(">>> [InterviewAiEngine] Gọi LLM qua AiService (mode={})",
                        hasTools ? "TOOL_CALLING" : "CONTENT");
                String result = hasTools
                        ? aiService.generateWithTools(task, systemPrompt, userPrompt, tools)
                        : aiService.generateContent(task, systemPrompt, userPrompt);
                if (result != null && !result.isBlank()) {
                    return result;
                }
                log.warn(">>> [InterviewAiEngine] AiService trả về rỗng -> Thử fallback sang Spring AI ChatModel...");
            } catch (Exception e) {
                log.warn(">>> [InterviewAiEngine] AiService gặp lỗi: {} -> Thử fallback sang Spring AI ChatModel...",
                        e.getMessage());
            }
        } else {
            log.info(">>> [InterviewAiEngine] AiService không khả dụng -> Fallback sang Spring AI ChatModel...");
        }

        // 2. Dự phòng sang Spring AI ChatModel (Ollama)
        if (chatModel != null) {
            String chatModelName = chatModel.getClass().getSimpleName();
            log.info(">>> [InterviewAiEngine Fallback] Gọi Spring AI ChatModel ({})", chatModelName);
            Prompt prompt = new Prompt(List.of(
                    new SystemMessage(systemPrompt),
                    new UserMessage(userPrompt)));
            return chatModel.call(prompt).getResult().getOutput().getContent();
        }

        log.error(
                ">>> [InterviewAiEngine] Không có mô hình AI LLM nào khả dụng (cả AiService và ChatModel đều không dùng được).");
        throw new IllegalStateException("Không có mô hình AI LLM nào khả dụng.");
    }

    @Override
    public List<GeneratedQuestionDto> generateInitialQuestions(String position, String level, String topic,
            String cvSkills) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String top = topic != null && !topic.isBlank() ? topic : "HTML/CSS & Frontend Basics";
        String skills = cvSkills != null && !cvSkills.isBlank() ? cvSkills : "HTML, CSS, JavaScript, React";

        try {
            String promptText = String.format(InterviewPromptTemplates.GENERATE_INITIAL_QUESTIONS_PROMPT, pos, lvl, top,
                    skills);
            CompletableFuture<String> future = CompletableFuture.supplyAsync(
                    () -> callLlmContent(AiTask.QUESTION_GENERATION,
                            InterviewPromptTemplates.QUESTION_PLANNER_AGENT_PROMPT, promptText));
            String rawResponse = future.get(5, TimeUnit.SECONDS);
            List<GeneratedQuestionDto> result = parseQuestionNodes(parseJsonSafely(rawResponse), "TECHNICAL",
                    "Chuyên môn");
            if (!result.isEmpty()) {
                return result;
            }
        } catch (TimeoutException te) {
            log.info(">>> [InterviewAiEngine] LLM quá 5s khi tạo câu hỏi ban đầu, tự động dùng Expert Blueprint.");
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM generateInitialQuestions gặp sự cố, chuyển sang Expert Fallback: {}",
                    e.getMessage());
        }

        return getFallbackInitialQuestions(pos, lvl, skills);
    }

    @Override
    public AnswerEvaluationResult evaluateAnswer(String position, String level, String questionText, String answerText,
            boolean isFollowUp,
            String groundTruthSummary, String groundTruthDetail, String groundTruthCode) {
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String ans = answerText != null && !answerText.isBlank() ? answerText.trim() : "Không có câu trả lời / im lặng";

        // Tính số từ thực tế của câu trả lời
        int wordCount = ans.split("\\s+").length;

        // Có đáp án chuẩn (từ ngân hàng câu hỏi hoặc sampleAnswer hợp lệ của câu hỏi)
        // thì LLM chỉ chấm điểm; chưa có thì LLM phải viết thêm suggestedAnswer.
        boolean hasGroundTruth = groundTruthDetail != null && !groundTruthDetail.isBlank();

        try {
            String promptText;
            if (hasGroundTruth) {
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
                promptText = String.format(InterviewPromptTemplates.EVALUATE_ANSWER_PROMPT, pos, lvl, questionText, ans,
                        isFollowUp ? "Câu hỏi phụ (Follow-up)" : "Câu hỏi chính");
            }

            CompletableFuture<String> future = CompletableFuture.supplyAsync(
                    () -> callLlmContent(AiTask.ANSWER_EVALUATION,
                            InterviewPromptTemplates.ANSWER_EVALUATOR_AGENT_PROMPT, promptText));
            String rawResponse = future.get(10, TimeUnit.SECONDS);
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

                    String feedback = root.path("feedback")
                            .asText("Ứng viên trả lời rành mạch, có hiểu biết về chủ đề.");
                    String suggestedAnswer;
                    if (hasGroundTruth) {
                        // Prompt có barem không yêu cầu suggestedAnswer: dùng thẳng đáp án chuẩn
                        suggestedAnswer = groundTruthDetail;
                    } else {
                        String llmAnswer = root.path("suggestedAnswer").asText("").trim();
                        suggestedAnswer = llmAnswer.isEmpty() ? null : llmAnswer;
                    }

                    // Prompt không còn yêu cầu polishedAnswer / keyImprovements / followUpQuestion:
                    // service không đọc các trường này, rẽ nhánh câu hỏi nâng cao do
                    // InterviewServiceImpl tự quyết dựa trên điểm số.
                    return AnswerEvaluationResult.builder()
                            .score(finalScore)
                            .feedback(feedback)
                            .suggestedAnswer(suggestedAnswer)
                            .polishedAnswer(null)
                            .keyImprovements(null)
                            .followUpQuestion(null)
                            .hasFollowUp(false)
                            .build();
                }
            }
        } catch (TimeoutException te) {
            log.info(
                    ">>> [InterviewAiEngine] LLM quá 10s khi chấm câu trả lời, tự động kích hoạt Expert Fallback tức thì.");
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM evaluateAnswer gặp sự cố, chuyển sang Expert Fallback: {}",
                    e.getMessage());
        }

        return evaluateAnswerFallback(pos, lvl, questionText, ans, isFollowUp, groundTruthSummary, groundTruthDetail);
    }

    @Override
    public InterviewReportResult generateFinalReport(String position, String level, List<InterviewLogEntry> logs,
            float focusScore, float attireScore) {
        // Nếu không có vị trí ứng tuyển thì mặc định là Frontend Developer
        String pos = position != null && !position.isBlank() ? position : "Frontend Developer";
        // Chuẩn hóa cấp độ ứng viên: chỉ nhận INTERN, các trường hợp còn lại là FRESHER
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        // Tổng điểm và số lượng câu hỏi thuộc từng nhóm đánh giá
        float techSum = 0;
        int techCount = 0;
        float probSum = 0;
        int probCount = 0;
        float commSum = 0;
        int commCount = 0;
        // Đếm tổng số câu hỏi ứng viên đã trả lời
        int answeredCount = 0;
        // Đếm số câu đã trả lời, không tính câu khởi động hoặc chào hỏi
        int nonWarmUpAnsweredCount = 0;
        // Kiểm tra danh sách lịch sử phỏng vấn có dữ liệu hay không
        if (logs != null && !logs.isEmpty()) {
            // Duyệt qua từng câu hỏi trong lịch sử phỏng vấn
            for (InterviewLogEntry l : logs) {
                // Lấy điểm của câu hỏi, nếu chưa có điểm thì mặc định bằng 0
                float s = l.getScore() != null ? l.getScore() : 0.0f;
                // Kiểm tra ứng viên có thực sự đưa ra câu trả lời hay không
                boolean isAnswered = isAnsweredLog(l);
                // Lấy loại câu hỏi và chuyển thành chữ in hoa để thống nhất khi so sánh
                String type = l.getQuestionType() != null ? l.getQuestionType().toUpperCase() : "";
                // Nếu câu hỏi đã được trả lời
                if (isAnswered) {
                    // Tăng tổng số câu hỏi đã trả lời
                    answeredCount++;
                    // Không tính câu khởi động và chào hỏi vào số câu trả lời chính
                    if (!type.contains("WARM_UP") && !type.contains("GREETING")) {
                        nonWarmUpAnsweredCount++;
                    }
                }
                // Phân loại câu hỏi để cộng điểm vào đúng nhóm đánh giá
                if (isProblemSolvingLog(l)) {
                    // Câu hỏi giải quyết vấn đề: cộng điểm và tăng số lượng
                    probSum += s;
                    probCount++;
                } else if (isCommunicationLog(l)) {
                    // Câu hỏi giao tiếp: cộng điểm và tăng số lượng
                    commSum += s;
                    commCount++;
                } else {
                    // Các câu hỏi còn lại được xếp vào nhóm kiến thức chuyên môn
                    techSum += s;
                    techCount++;
                }
            }
        }

        // CHẶN TRƯỜNG HỢP CHƯA TRẢ LỜI BẤT KỲ CÂU HỎI NÀO
        // Không cho phép AI tự đánh giá hoặc tạo điểm khi ứng viên chưa có câu trả lờ
        // NO_HIRE
        if (answeredCount == 0) {
            // Trả về báo cáo mặc định với toàn bộ điểm bằng 0 và kết quả NO_HIRE
            return InterviewReportResult.builder()
                    // Điểm tổng thể và các nhóm năng lực đều bằng 0
                    .overallScore(0.0f)
                    .technicalScore(0.0f)
                    .problemSolvingScore(0.0f)
                    .communicationScore(0.0f)
                    // Không đề xuất tuyển dụng do ứng viên chưa hoàn thành phỏng vấn
                    .recommendation("NO_HIRE")
                    // Nhận xét tổng quan về việc chưa có câu trả lời
                    .overallSummary(
                            "Ứng viên chưa hoàn thành các câu hỏi trong phiên phỏng vấn. Bạn cần luyện tập và trả lời đầy đủ các câu hỏi để hệ thống đánh giá năng lực chính xác.")
                    // Những điểm tích cực và hạn chế được xác định theo trạng thái phiên phỏng vấn
                    .strengths(List.of("Đã chủ động tham gia phòng phỏng vấn"))

                    .weaknesses(
                            List.of("Chưa trả lời các câu hỏi kỹ thuật và tình huống", "Bỏ qua các câu hỏi phỏng vấn"))
                    // Nhận xét về kiến thức chuyên môn
                    .technicalDetails(List.of(
                            "Chưa ghi nhận câu trả lời cho các câu hỏi kỹ thuật chuyên môn.",
                            "Cần hoàn thành câu hỏi để hệ thống đánh giá kiến thức nền tảng."))
                    // Gợi ý cải thiện kiến thức chuyên môn
                    .technicalTip("Hãy ôn tập kiến thức cốt lõi và tham gia trả lời đầy đủ từng câu hỏi.")
                    // Nhận xét về khả năng giải quyết vấn đề
                    .problemSolvingDetails(List.of(
                            "Chưa giải quyết các bài toán tình huống thực tế.",
                            "Chưa ghi nhận phương pháp bóc tách vấn đề kỹ thuật."))
                    // Gợi ý cải thiện kỹ năng giải quyết vấn đề
                    .problemSolvingTip("Luyện tập phương pháp STAR và cách xử lý sự cố thực tế.")
                    // Nhận xét về khả năng giao tiếp
                    .communicationDetails(List.of(
                            "Chưa có tương tác hoặc câu trả lời nào với người phỏng vấn.",
                            "Cần rèn luyện phản xạ và giao tiếp tự tin."))
                    // Gợi ý cải thiện kỹ năng giao tiếp
                    .communicationTip("Tự tin trình bày quan điểm và trả lời trực tiếp vào trọng tâm.")
                    // Chỉ tạo nhận xét về mức độ tập trung nếu có dữ liệu đánh giá
                    .focusDetails(focusScore > 0
                            ? List.of("Chưa duy trì đủ thời lượng phỏng vấn.", "Cần tập trung trong suốt quá trình.")
                            : Collections.emptyList())
                    // Gợi ý cải thiện mức độ tập trung
                    .focusTip(focusScore > 0 ? "Đặt webcam ngang tầm mắt và giữ ánh nhìn ổn định." : null)
                    // Chỉ tạo nhận xét về trang phục nếu có dữ liệu đánh giá
                    .attireDetails(attireScore > 0 ? List.of("Tác phong ban đầu được ghi nhận.",
                            "Cần chuẩn bị không gian phỏng vấn nghiêm túc.") : Collections.emptyList())

                    .attireTip(attireScore > 0 ? "Chuẩn bị trang phục lịch sự và góc máy đủ sáng." : null)
                    // Xây dựng nội dung đánh giá theo cấu trúc STAR
                    .starBreakdown(List.of(
                            "Situation: Đã tạo phiên phỏng vấn cho vị trí " + pos + " (" + lvl + ").",
                            "Task: Cần giải quyết các bài toán phỏng vấn chuyên môn và tình huống.",
                            "Action: Ứng viên chưa thực hiện trả lời các câu hỏi đã giao.",
                            "Result: 0/100 điểm - Không đạt yêu cầu tuyển dụng do chưa hoàn thành nội dung phỏng vấn."))
                    // Đưa ra kế hoạch hành động giúp ứng viên cải thiện
                    .actionPlan(List.of(
                            "Bắt đầu lại phiên phỏng vấn và trả lời đầy đủ từng câu hỏi",
                            "Ôn tập lại các kiến thức trọng tâm của vị trí " + pos,
                            "Luyện tập trả lời theo cấu trúc STAR trước khi phỏng vấn chính thức"))
                    .build();
        }
        // TÍNH ĐIỂM TRUNG BÌNH THỰC TẾ TỪ DỮ LIỆU PHỎNG VẤN

        // Tính điểm kiến thức chuyên môn bằng tổng điểm chia số câu hỏi thuộc nhóm này
        // Làm tròn đến 1 chữ số thập phân; nếu không có câu hỏi thì mặc định 0
        float realTech = techCount > 0 ? Math.round((techSum / techCount) * 10.0f) / 10.0f : 0.0f;
        // Tính điểm giải quyết vấn đề
        // Nếu không có câu hỏi thuộc nhóm này thì sử dụng điểm kỹ thuật làm điểm thay
        // thế
        float realProb = probCount > 0 ? Math.round((probSum / probCount) * 10.0f) / 10.0f
                : (techCount > 0 ? realTech : 0.0f);
        // Tính điểm giao tiếp trung bình
        // Nếu không có câu hỏi giao tiếp thì tạm sử dụng điểm kỹ thuật làm giá trị thay
        // thế
        float rawCommAvg = commCount > 0 ? (commSum / commCount) : (techCount > 0 ? realTech : 0.0f);
        // Xử lý trường hợp ứng viên chỉ trả lời câu chào hỏi hoặc câu khởi động
    // Giảm điểm giao tiếp theo tỷ lệ số câu đã trả lời trên tổng số câu trong phiên
        if (nonWarmUpAnsweredCount == 0 && logs != null && logs.size() > 1) {
            // Nếu ứng viên chỉ trả lời câu chào hỏi WARM_UP rồi bỏ trống toàn bộ câu hỏi
            // chính, điều chỉnh theo tỷ lệ tham gia thực tế
            rawCommAvg = rawCommAvg * ((float) answeredCount / logs.size());
        }
        // Làm tròn điểm giao tiếp đến 1 chữ số thập phân
        float realComm = Math.round(rawCommAvg * 10.0f) / 10.0f;

        // Lấy điểm số đã tính toán trực tiếp từ logs
        // Không sử dụng điểm do AI tự sinh để tránh sai lệch kết quả đánh giá
        float tech = realTech;
        float prob = realProb;
        float comm = realComm;

        // TÍNH ĐIỂM TỔNG THỂ THEO TRỌNG SỐ
        float weightedOverall;
        // Nếu có điểm tập trung hoặc trang phục:
        // Kiến thức chuyên môn chiếm 45%, giải quyết vấn đề 25%,
        // giao tiếp 15%, tập trung 7.5% và trang phục 7.5%
        if (focusScore > 0.0f || attireScore > 0.0f) {
            weightedOverall = tech * 0.45f + prob * 0.25f + comm * 0.15f + focusScore * 0.075f
                    + attireScore * 0.075f;
        } else {
            // Nếu không có dữ liệu tập trung và trang phục:
            // Chỉ tính điểm dựa trên 3 nhóm năng lực chuyên môn
            // Kiến thức chuyên môn 50%, giải quyết vấn đề 30%, giao tiếp 20%
            weightedOverall = tech * 0.50f + prob * 0.30f + comm * 0.20f;
        }
        // Làm tròn điểm tổng thể đến 1 chữ số thập phân
        float overall = Math.round(weightedOverall * 10.0f) / 10.0f;
        // XÁC ĐỊNH KẾT QUẢ ĐỀ XUẤT TUYỂN DỤNG
        String rec;
        if (tech < 35.0f || overall < 45.0f) {
            rec = "NO_HIRE";// Ứng viên không đáp ứng yêu cầu tối thiểu
        } else if (overall < 65.0f) {
            rec = "TRAIN_MORE";// Ứng viên cần tiếp tục rèn luyện trước khi ứng tuyển
        } else if (overall < 80.0f) {
            rec = "HIRE";// Ứng viên đạt mức có thể xem xét tuyển dụng
        } else {
            rec = "STRONG_HIRE";// Ứng viên có năng lực nổi bật
        }

        // GỌI AI ĐỂ TẠO NHẬN XÉT VÀ BÁO CÁO PHỎNG VẤN
        // AI chỉ viết nhận xét văn bản, điểm số và kết luận lấy từ phần tính toán ở trên
        try {
            // Chuyển toàn bộ lịch sử phỏng vấn thành chuỗi JSON
            // Để AI có thể đọc nội dung câu hỏi, câu trả lời và điểm đánh giá
            String logsJson = objectMapper.writeValueAsString(logs);
            // Tạo prompt bằng cách truyền các thông tin: vị trí, cấp độ, điểm tập trung,
            // điểm trang phục, điểm từng nhóm năng lực, điểm tổng, kết luận và lịch sử phỏng vấn
            String promptText = String.format(InterviewPromptTemplates.GENERATE_FINAL_REPORT_PROMPT, pos, lvl,
                    focusScore, attireScore, tech, prob, comm, overall, rec, logsJson);
            // Gửi prompt đến mô hình AI và nhận nội dung phản hồi
            String rawResponse = callLlmContent(AiTask.FINAL_REPORT,
                    InterviewPromptTemplates.CAREER_COACH_AGENT_PROMPT, promptText);
            // Phân tích phản hồi của AI thành cấu trúc JSON để xử lý
            JsonNode root = parseJsonSafely(rawResponse);
            // Chỉ tiếp tục xử lý khi phản hồi AI có thể phân tích thành JSON hợp lệ
            if (root != null) {
// Các xử lý tiếp theo sẽ sử dụng:
            // tech, prob, comm: điểm từng nhóm năng lực
            // overall: điểm tổng thể
            // rec: kết quả đề xuất tuyển dụng
            // root: nội dung nhận xét do AI tạo ra
            // Lấy nhận xét tổng quan từ phản hồi JSON của AI
            // Nếu AI không trả về nội dung thì sử dụng nhận xét mặc định
                String summary = root.path("overallSummary")
                        .asText("Ứng viên thể hiện thái độ tích cực, có tiềm năng phát triển tốt.");
            // Lấy danh sách điểm mạnh từ JSON và chuyển thành List<String>
                List<String> rawStrengths = extractStringList(root.get("strengths"));
                // Giới hạn danh sách điểm mạnh tối đa 2 phần tử
                // stream() tạo luồng dữ liệu, limit(2) lấy 2 phần tử đầu tiên, toList() chuyển về List
                List<String> strengths = rawStrengths.stream().limit(2).toList();
                // Nếu AI không cung cấp điểm mạnh thì sử dụng nội dung mặc định
                if (strengths.isEmpty()) {
                    strengths = List.of("Nắm bắt nhanh yêu cầu phỏng vấn", "Giao tiếp rõ ràng, thái độ cầu tiến");
                }
// Lấy danh sách điểm yếu từ phản hồi JSON của AI
                List<String> rawWeaknesses = extractStringList(root.get("weaknesses"));
                // Chỉ lấy tối đa 2 điểm yếu để tránh báo cáo quá dài
                List<String> weaknesses = rawWeaknesses.stream().limit(2).toList();
                // Nếu AI không cung cấp điểm yếu thì sử dụng nội dung mặc định
                if (weaknesses.isEmpty()) {
                    weaknesses = List.of("Cần đào sâu hơn về tối ưu hiệu năng", "Nâng cao tốc độ giải quyết bài toán");
                }

// Lấy lời khuyên cải thiện kiến thức chuyên môn từ AI
// asText(null): nếu không có nội dung thì trả về null
                List<String> technicalDetails = extractStringList(root.get("technicalDetails")).stream().limit(2)
                        .toList();
                // Nếu không có nhận xét thì dựa vào điểm kỹ thuật để tạo nhận xét mặc định
                String technicalTip = root.path("technicalTip").asText(null);
                if (technicalDetails.isEmpty()) {
                    technicalDetails = tech >= 75
                            ? List.of("Nắm chắc các khái niệm nền tảng và best practices.",
                                    "Khả năng liên hệ kiến thức với các bài toán thực tế tự tin.")
                            : (tech >= 50
                                    ? List.of("Nắm được khái niệm cơ bản nhưng còn lúng túng khi giải thích sâu.",
                                            "Có tư duy công nghệ đúng đắn nhưng thiếu dẫn chứng thực chiến.")
                                    : List.of("Hổng kiến thức nền tảng trọng tâm của vị trí ứng tuyển.",
                                            "Chưa trình bày được giải pháp kỹ thuật cụ thể cho câu hỏi."));
                }
                // Kiểm tra điểm kỹ thuật có bị null hoặc chỉ chứa khoảng trắng hay không
                if (technicalTip == null || technicalTip.isBlank()) {
                    technicalTip = tech >= 70
                            ? "Tiếp tục đào sâu vào kiến trúc hệ thống và tối ưu hiệu năng."
                            : "Ưu tiên ôn tập theo lộ trình Flashcards và làm lại các bài Quiz chuyên môn.";
                }
// Lấy tối đa 2 nhận xét về khả năng giải quyết vấn đề từ AI
                List<String> problemSolvingDetails = extractStringList(root.get("problemSolvingDetails")).stream()
                        .limit(2).toList();
                // Lấy lời khuyên cải thiện kỹ năng giải quyết vấn đề từ AI
                String problemSolvingTip = root.path("problemSolvingTip").asText(null);
                // Nếu AI không cung cấp nhận xét về khả năng giải quyết vấn đề
                // Dựa vào điểm giải quyết vấn đề để tạo nhận xét thay thế
                if (problemSolvingDetails.isEmpty()) {
                    
                    problemSolvingDetails = prob >= 75
                            ? List.of("Tiếp cận bài toán có phương pháp, biết phân tách vấn đề.",
                                    "Tư duy logic nhạy bén, phản xạ tốt trước câu hỏi đổi yêu cầu.")
                            : (prob >= 50
                                    ? List.of("Đưa ra được hướng giải quyết nhưng chưa tính hết các edge cases.",
                                            "Giải pháp xử lý được phần ngọn nhưng chưa đào sâu root cause.")
                                    : List.of("Lúng túng khi tiếp nhận đề bài, chưa có quy trình phân tích.",
                                            "Giải pháp đưa ra còn mơ hồ hoặc chưa khả thi trong thực tế."));
                }
                // Kiểm tra lời khuyên giải quyết vấn đề có bị thiếu hay không
                if (problemSolvingTip == null || problemSolvingTip.isBlank()) {
                    problemSolvingTip = prob >= 70
                            ? "Rèn luyện thêm kỹ năng thiết kế hệ thống chịu tải cao."
                            : "Hãy áp dụng mô hình STAR hoặc phương pháp 5 Whys khi đối mặt với tình huống hóc búa.";
                }
// Lấy tối đa 2 nhận xét về khả năng giao tiếp từ AI
                List<String> communicationDetails = extractStringList(root.get("communicationDetails")).stream()
                        .limit(2).toList();
                       // Lấy lời khuyên cải thiện khả năng giao tiếp từ AI 
                String communicationTip = root.path("communicationTip").asText(null);
                // Nếu AI không trả về nhận xét giao tiếp
                if (communicationDetails.isEmpty()) {
                    communicationDetails = comm >= 75
                            ? List.of("Trình bày mạch lạc, tự tin và phát âm rõ ràng.",
                                    "Cấu trúc câu trả lời logic, tập trung vào trọng tâm.")
                            : (comm >= 50
                                    ? List.of("Diễn đạt đôi chỗ còn dài dòng hoặc dùng nhiều từ đệm.",
                                            "Chưa biết cách tóm lược ý chính khi trả lời câu hỏi rộng.")
                                    : List.of("Câu trả lời thiếu cấu trúc rõ ràng, diễn đạt còn ấp úng.",
                                            "Khả năng giải thích khái niệm phức tạp một cách đơn giản còn yếu."));
                }
                // Kiểm tra lời khuyên giao tiếp có bị thiếu hay không
                if (communicationTip == null || communicationTip.isBlank()) {
                    communicationTip = comm >= 70
                            ? "Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực."
                            : "Áp dụng nguyên tắc 'Kết luận trước - Diễn giải sau' để câu trả lời luôn sắc bén.";
                }
// Lấy tối đa 2 nhận xét về mức độ tập trung từ AI
                List<String> focusDetails = extractStringList(root.get("focusDetails")).stream().limit(2).toList();
                // Lấy lời khuyên cải thiện mức độ tập trung từ AI
                String focusTip = root.path("focusTip").asText(null);
                if (focusDetails.isEmpty() && focusScore > 0.0f) {
                    focusDetails = focusScore >= 75
                            ? List.of("Duy trì giao tiếp bằng mắt trực diện với camera tự nhiên, ổn định.",
                                    "Ít đảo mắt hoặc phân tâm bởi các yếu tố bên ngoài.")
                            : List.of("Thỉnh thoảng nhìn lệch khỏi camera hoặc nhìn xuống trong lúc trả lời.",
                                    "Độ tập trung có xu hướng giảm nhẹ về cuối câu hỏi dài.");
                }
                if ((focusTip == null || focusTip.isBlank()) && focusScore > 0.0f) {
                    focusTip = focusScore >= 75
                            ? "Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại."
                            : "Đặt camera ngang tầm mắt và dán điểm đánh dấu nhỏ cạnh webcam để dễ định hình ánh nhìn.";
                }
// Lấy tối đa 2 nhận xét về trang phục và tác phong từ AI
                List<String> attireDetails = extractStringList(root.get("attireDetails")).stream().limit(2).toList();
                String attireTip = root.path("attireTip").asText(null);
                if (attireDetails.isEmpty() && attireScore > 0.0f) {
                    attireDetails = attireScore >= 75
                            ? List.of("Trang phục lịch sự, chỉnh chu phù hợp với môi trường công nghệ.",
                                    "Tư thế ngồi thẳng thắn, góc máy quay ngang tầm mắt, đủ sáng.")
                            : List.of("Trang phục ở mức chấp nhận được, có thể nâng cấp thêm tính chuyên nghiệp.",
                                    "Ánh sáng phòng hơi tối khiến khung hình chưa thật sự rõ nét.");
                }
                if ((attireTip == null || attireTip.isBlank()) && attireScore > 0.0f) {
                    attireTip = attireScore >= 75
                            ? "Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng."
                            : "Cải thiện nguồn sáng chiếu trực diện vào khuôn mặt và ngồi vững vàng trong suốt buổi.";
                }
                // Lấy danh sách nội dung đánh giá theo mô hình STAR từ phản hồi AI
                // Danh sách này gồm Situation, Task, Action và Result
                List<String> starBreakdown = extractStringList(root.get("starBreakdown"));
                // Lấy danh sách kế hoạch hành động giúp ứng viên cải thiện năng lực
                List<String> actionPlan = extractStringList(root.get("actionPlan"));
// Bắt đầu sử dụng Builder để tạo đối tượng kết quả báo cáo phỏng vấn
                return InterviewReportResult.builder()
                        .overallScore(overall)
                        .technicalScore(tech)
                        .problemSolvingScore(prob)
                        .communicationScore(comm)
                        .recommendation(rec)
                        .strengths(strengths)
                        .weaknesses(weaknesses)
                        .overallSummary(summary)
                        .technicalDetails(technicalDetails)
                        .technicalTip(technicalTip)
                        .problemSolvingDetails(problemSolvingDetails)
                        .problemSolvingTip(problemSolvingTip)
                        .communicationDetails(communicationDetails)
                        .communicationTip(communicationTip)
                        .focusDetails(focusDetails)
                        .focusTip(focusTip)
                        .attireDetails(attireDetails)
                        .attireTip(attireTip)
                        .starBreakdown(starBreakdown)
                        .actionPlan(actionPlan)
                        .build();
            }
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM generateFinalReport gặp sự cố, chuyển sang Expert Fallback: {}",
                    e.getMessage());
        }

        return generateFinalReportFallback(pos, lvl, logs, focusScore, attireScore);
    }

    @Override
    public List<GeneratedQuestionDto> generateScenarioAndBehavioralQuestions(
            String position,
            String level,
            List<String> techStacks,
            List<String> detectedProjects) {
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
            CompletableFuture<String> future = CompletableFuture.supplyAsync(
                    () -> callLlmContent(AiTask.QUESTION_GENERATION,
                            InterviewPromptTemplates.QUESTION_PLANNER_AGENT_PROMPT, promptText));
            String rawResponse = future.get(5, TimeUnit.SECONDS);
            List<GeneratedQuestionDto> result = parseQuestionNodes(parseJsonSafely(rawResponse), "SITUATIONAL",
                    "Tình huống & Kỹ năng mềm");
            if (result.size() >= 2) {
                return result;
            }
        } catch (TimeoutException te) {
            log.info(">>> [InterviewAiEngine] LLM quá 5s khi tạo câu hỏi tình huống, tự động dùng Expert Blueprint.");
        } catch (Exception e) {
            log.warn(
                    ">>> [InterviewAiEngine] LLM generateScenarioAndBehavioralQuestions gặp sự cố, chuyển sang Expert Fallback: {}",
                    e.getMessage());
        }

        return getFallbackScenarioAndBehavioralQuestions(pos, lvl, techStacks, detectedProjects);
    }

    private List<GeneratedQuestionDto> parseQuestionNodes(JsonNode root, String defaultQuestionType,
            String defaultCategory) {
        if (root == null || !root.has("questions") || !root.get("questions").isArray()) {
            return Collections.emptyList();
        }
        List<GeneratedQuestionDto> result = new ArrayList<>();
        for (JsonNode qNode : root.get("questions")) {
            result.add(GeneratedQuestionDto.builder()
                    .orderIndex(qNode.path("orderIndex").asInt(result.size() + 1))
                    .content(qNode.path("content").asText())
                    .questionType(qNode.path("questionType").asText(defaultQuestionType))
                    .category(qNode.path("category").asText(defaultCategory))
                    .expectedKeywords(textOrNull(qNode, "expectedKeywords"))
                    .sampleAnswer(textOrNull(qNode, "sampleAnswer"))
                    .rubric(textOrNull(qNode, "rubric"))
                    .module(textOrNull(qNode, "module"))
                    .competency(textOrNull(qNode, "competency"))
                    .difficulty(textOrNull(qNode, "difficulty"))
                    .estimatedDurationMinutes(qNode.hasNonNull("estimatedDurationMinutes")
                            ? qNode.path("estimatedDurationMinutes").asDouble()
                            : 3.0)
                    .source("LLM_GENERATED")
                    .build());
        }
        return result;
    }

    /** Đọc chuỗi từ JSON, đã trim; trả về null nếu thiếu hoặc rỗng. */
    private static String textOrNull(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) {
            return null;
        }
        String value = node.path(field).asText("").trim();
        return value.isEmpty() ? null : value;
    }

    @Override
    public GeneratedQuestionBatchResult generateMissingModuleQuestions(QuestionGenerationContext context) {
        if (context == null || context.getNeededCountPerModule() == null
                || context.getNeededCountPerModule().isEmpty()) {
            return GeneratedQuestionBatchResult.builder().build();
        }

        String pos = context.getPosition() != null ? context.getPosition() : "BACKEND_DEVELOPER";
        String lvl = context.getLevel() != null ? context.getLevel() : "FRESHER";
        int duration = context.getDurationMinutes() != null ? context.getDurationMinutes() : 30;

        StringBuilder modulesNeededText = new StringBuilder();
        int totalNeeded = 0;
        for (Map.Entry<InterviewModule, Integer> entry : context.getNeededCountPerModule().entrySet()) {
            if (entry.getValue() != null && entry.getValue() > 0) {
                totalNeeded += entry.getValue();
                modulesNeededText.append(String.format("- Module %s (%s): Cần tạo chính xác %d câu hỏi.\n",
                        entry.getKey().name(), entry.getKey().getDescription(), entry.getValue()));
            }
        }

        if (totalNeeded == 0) {
            return GeneratedQuestionBatchResult.builder().build();
        }

        StringBuilder compText = new StringBuilder();
        if (context.getTargetCompetenciesPerModule() != null) {
            context.getTargetCompetenciesPerModule().forEach((m, comps) -> {
                if (comps != null && !comps.isEmpty()) {
                    compText.append(String.format("- %s: %s\n", m.name(), String.join("; ", comps)));
                }
            });
        }
        if (compText.length() == 0) {
            compText.append("Kiến thức nền tảng và năng lực kỹ thuật phù hợp với vị trí ").append(pos).append(" (")
                    .append(lvl).append(").\n");
        }

        String techStr = (context.getTechStacks() != null && !context.getTechStacks().isEmpty())
                ? String.join(", ", context.getTechStacks())
                : "Công nghệ chính của vị trí " + pos;

        String projStr = (context.getDetectedProjects() != null && !context.getDetectedProjects().isEmpty())
                ? String.join(", ", context.getDetectedProjects())
                : "Dự án thực tế / đồ án trong CV";

        StringBuilder avoidText = new StringBuilder();
        if (context.getExistingQuestionContentsToAvoid() != null
                && !context.getExistingQuestionContentsToAvoid().isEmpty()) {
            int aIdx = 1;
            for (String q : context.getExistingQuestionContentsToAvoid()) {
                avoidText.append(aIdx++).append(". ").append(q).append("\n");
                if (aIdx > 20)
                    break;
            }
        } else {
            avoidText.append("(Chưa có câu hỏi nào cần tránh)\n");
        }

        try {
            String promptText = String.format(
                    InterviewPromptTemplates.GENERATE_MODULE_QUESTIONS_PROMPT,
                    pos, lvl, duration,
                    modulesNeededText.toString().trim(),
                    compText.toString().trim(),
                    techStr, projStr,
                    avoidText.toString().trim());

            CompletableFuture<String> future = CompletableFuture
                    .supplyAsync(() -> callLlmWithTools(AiTask.QUESTION_GENERATION,
                            InterviewPromptTemplates.QUESTION_PLANNER_AGENT_PROMPT,
                            promptText, context.getTools()));
            String rawResponse = future.get(8, TimeUnit.SECONDS);
            JsonNode root = parseJsonSafely(rawResponse);
            if (root != null) {
                List<GeneratedQuestionDto> list = new ArrayList<>();
                List<String> unfulfilled = extractStringList(root.get("unfulfilledCompetencies"));

                if (root.has("questions") && root.get("questions").isArray()) {
                    for (JsonNode qNode : root.get("questions")) {
                        String modStr = qNode.path("module").asText("FUNDAMENTALS");
                        InterviewModule mod = InterviewModule.fromString(modStr);

                        // Quy tắc: Nếu coding=false, tuyệt đối không tạo câu hỏi CODING
                        if (mod == InterviewModule.CODING) {
                            Integer neededCoding = context.getNeededCountPerModule().get(InterviewModule.CODING);
                            if (neededCoding == null || neededCoding <= 0) {
                                continue;
                            }
                        }

                        String content = qNode.path("content").asText("");
                        if (content.isBlank())
                            continue;

                        list.add(GeneratedQuestionDto.builder()
                                .module(mod.name())
                                .competency(qNode.path("competency").asText(mod.getDescription()))
                                .content(content)
                                .questionType(qNode.path("questionType").asText("TECHNICAL"))
                                .category(qNode.path("category").asText(mod.name()))
                                .difficulty(qNode.path("difficulty")
                                        .asText(lvl.contains("INTERN") ? "CƠ BẢN" : "TRUNG BÌNH"))
                                .expectedKeywords(textOrNull(qNode, "expectedKeywords"))
                                .sampleAnswer(textOrNull(qNode, "sampleAnswer"))
                                .rubric(qNode.path("rubric").asText("1đ: Chưa đạt; 3đ: Đạt cơ bản; 5đ: Xuất sắc"))
                                .estimatedDurationMinutes(
                                        qNode.path("estimatedDurationMinutes").asDouble(mod.getEstimatedDuration(lvl)))
                                .followUpQuestion(qNode.hasNonNull("followUpQuestion")
                                        ? qNode.path("followUpQuestion").asText(null)
                                        : null)
                                .source("LLM_GENERATED")
                                .build());
                    }
                }

                if (!list.isEmpty()) {
                    return GeneratedQuestionBatchResult.builder()
                            .questions(list)
                            .unfulfilledCompetencies(unfulfilled)
                            .notes("Sinh từ LLM thành công")
                            .build();
                }
            }
        } catch (TimeoutException te) {
            log.info(">>> [InterviewAiEngine] LLM quá 8s khi sinh câu hỏi theo module, chuyển sang Expert Fallback.");
        } catch (Exception e) {
            log.warn(">>> [InterviewAiEngine] LLM generateMissingModuleQuestions gặp sự cố, chuyển sang Fallback: {}",
                    e.getMessage());
        }

        return getFallbackMissingModuleQuestions(context);
    }

    private GeneratedQuestionBatchResult getFallbackMissingModuleQuestions(QuestionGenerationContext context) {
        String pos = context.getPosition() != null ? context.getPosition() : "BACKEND_DEVELOPER";
        String lvl = context.getLevel() != null ? context.getLevel() : "FRESHER";
        List<String> tech = context.getTechStacks() != null ? context.getTechStacks() : Collections.emptyList();
        List<String> proj = context.getDetectedProjects() != null ? context.getDetectedProjects()
                : Collections.emptyList();

        List<GeneratedQuestionDto> questions = new ArrayList<>();
        List<String> unfulfilled = new ArrayList<>();

        context.getNeededCountPerModule().forEach((module, neededCount) -> {
            if (neededCount == null || neededCount <= 0)
                return;

            // Nếu module CODING bị tắt (neededCount <= 0 hoặc không có), không tạo câu
            // CODING
            if (module == InterviewModule.CODING) {
                Boolean codingEnabled = context.getEnabledModules() != null
                        && context.getEnabledModules().contains(InterviewModule.CODING);
                if (!Boolean.TRUE.equals(codingEnabled)) {
                    return;
                }
            }

            for (int i = 0; i < neededCount; i++) {
                GeneratedQuestionDto q = createFallbackQuestionForModule(module, pos, lvl, i, tech, proj);
                if (q != null) {
                    questions.add(q);
                } else {
                    unfulfilled.add(module.name() + ": Không thể tạo câu hỏi đạt chuẩn");
                }
            }
        });

        return GeneratedQuestionBatchResult.builder()
                .questions(questions)
                .unfulfilledCompetencies(unfulfilled)
                .notes("Sinh từ Expert Fallback Engine")
                .build();
    }

    private GeneratedQuestionDto createFallbackQuestionForModule(
            InterviewModule module,
            String position,
            String level,
            int index,
            List<String> techStacks,
            List<String> projects) {
        String p = position.toUpperCase();
        String l = level.toUpperCase().contains("INTERN") ? "INTERN" : "FRESHER";
        String primaryTech = !techStacks.isEmpty() ? techStacks.get(0) : "công nghệ chính";
        String projectName = !projects.isEmpty() ? projects.get(0) : "đồ án/dự án gần nhất";

        String content = "";
        String competency = "";
        String questionType = "TECHNICAL";
        String keywords = "";
        String answer = "";
        String rubric = "1đ: Không trả lời được hoặc sai kiến thức cơ bản; 2đ: Dưới trung bình; 3đ: Nêu đúng định nghĩa cốt lõi; 4đ: Phân tích tốt và có liên hệ thực tế; 5đ: Xuất sắc, giải thích cơ chế ngầm và phương án tối ưu.";
        double duration = module.getEstimatedDuration(l);

        switch (module) {
            case FUNDAMENTALS -> {
                if (p.contains("BACKEND")) {
                    content = (index == 0)
                            ? String.format(
                                    "Trong phát triển Backend (%s), giải thích sự khác biệt giữa PUT và PATCH trong RESTful API? Khi nào nên chọn PATCH thay vì PUT để tối ưu băng thông và hạn chế xung đột dữ liệu?",
                                    primaryTech)
                            : "Cơ chế hoạt động của Database Index là gì? Tại sao chỉ mục B-Tree giúp tăng tốc độ đọc dữ liệu nhưng lại làm giảm tốc độ ghi?";
                    competency = "Kiến thức giao thức HTTP RESTful và thiết kế CSDL";
                    keywords = "PUT, PATCH, idempotent, payload, B-Tree, indexing, read vs write";
                    answer = "PUT thay thế toàn bộ resource (idempotent), PATCH cập nhật một phần. B-Tree index phân cấp tìm kiếm O(log N) tăng tốc đọc nhưng cần tái cấu trúc node khi ghi.";
                } else if (p.contains("FRONTEND")) {
                    content = (index == 0)
                            ? "Giải thích cơ chế Event Loop trong JavaScript? Phân biệt giữa Microtask Queue (Promise.then) và Macrotask Queue (setTimeout) cùng thứ tự ưu tiên thực thi?"
                            : "Trong React, cơ chế Virtual DOM và thuật toán Diffing hoạt động thế nào để tối ưu re-render?";
                    competency = "Cơ chế bất đồng bộ JavaScript và chu kỳ render giao diện";
                    keywords = "Event Loop, Microtask, Macrotask, Call Stack, Virtual DOM, Diffing";
                    answer = "Microtask được ưu tiên chạy hết trước Macrotask. Virtual DOM so sánh 2 cây element trên memory và chỉ cập nhật các DOM node thay đổi thực tế.";
                } else if (p.contains("MOBILE")) {
                    content = "Trình bày vòng đời của màn hình di động (Activity/ViewController) và cách xử lý lưu trữ trạng thái khi xoay màn hình tránh mất dữ liệu người dùng?";
                    competency = "Vòng đời ứng dụng di động và bảo toàn trạng thái (State preservation)";
                    keywords = "lifecycle, onSaveInstanceState, ViewModel, configuration change";
                    answer = "Sử dụng ViewModel hoặc SavedStateHandle để dữ liệu sống sót qua configuration change thay vì phụ thuộc biến instance thông thường.";
                } else if (p.contains("DEVOPS")) {
                    content = "Phân biệt giữa Docker Image và Docker Container? Giải thích cơ chế Copy-on-Write (CoW) và việc tối ưu các layers trong Dockerfile?";
                    competency = "Đóng gói container Docker và tối ưu hóa Dockerfile layers";
                    keywords = "Docker, Image, Container, Copy-on-Write, layers, multi-stage build";
                    answer = "Image là template chỉ đọc, Container là instance chạy với writable layer. Multi-stage build giúp giảm dung lượng image bằng cách loại bỏ build tools.";
                } else if (p.contains("DATA")) {
                    content = "Phân biệt giữa OLTP và OLAP? Tại sao trong hệ thống Data Warehouse người ta thường sử dụng Star Schema hoặc Snowflake Schema thay vì cấu trúc chuẩn hóa 3NF?";
                    competency = "Thiết kế mô hình dữ liệu Data Warehouse (Dimensional Modeling)";
                    keywords = "OLTP, OLAP, Star Schema, Fact, Dimension, Denormalization";
                    answer = "OLTP tối ưu giao dịch ghi nhanh (3NF), OLAP tối ưu truy vấn phân tích tổng hợp (Star schema với Fact và Dimension ít join hơn).";
                } else if (p.contains("AI")) {
                    content = "Giải thích hiện tượng Overfitting và Underfitting trong Machine Learning? Các kỹ thuật Regularization phổ biến (L1, L2, Dropout, Early Stopping) giúp giải quyết hiện tượng này ra sao?";
                    competency = "Nguyên lý huấn luyện mô hình và kiểm soát Overfitting";
                    keywords = "Overfitting, Underfitting, Bias-Variance tradeoff, L1, L2, Dropout";
                    answer = "Overfitting do mô hình học cả nhiễu của tập train. L1/L2 phạt trọng số lớn, Dropout tắt ngẫu nhiên nơ-ron giúp mô hình khái quát hóa tốt hơn.";
                } else if (p.contains("QA")) {
                    content = "Phân biệt giữa Regression Testing và Retesting? Khi nào trong quy trình CI/CD nên kích hoạt Smoke Test và khi nào nên chạy Full Regression Suite?";
                    competency = "Chiến lược kiểm thử tự động và phân loại mức độ kiểm thử";
                    keywords = "Regression testing, Retesting, Smoke test, CI/CD pipeline";
                    answer = "Retesting xác nhận bug đã sửa xong; Regression test kiểm tra tính năng cũ không bị ảnh hưởng. Smoke test chạy sau mỗi commit, Regression chạy trước release.";
                } else {
                    content = "Trình bày 4 tính chất của Lập trình Hướng đối tượng (OOP) và cho một ví dụ thực tế bạn đã áp dụng trong mã nguồn của mình?";
                    competency = "Nguyên lý thiết kế hướng đối tượng OOP";
                    keywords = "Encapsulation, Inheritance, Polymorphism, Abstraction";
                    answer = "Đóng gói, Kế thừa, Đa hình, Trừu tượng hóa giúp mã nguồn dễ bảo trì, mở rộng và tái sử dụng.";
                }
            }
            case PROBLEM_SOLVING -> {
                content = String.format(
                        "Trong dự án %s, giả sử hệ thống gặp tình huống một bảng dữ liệu người dùng tăng đột biến từ 10.000 lên 2.000.000 bản ghi khiến chức năng tìm kiếm bị treo. Bạn sẽ tiếp cận phân tích bottleneck và đưa ra các giải pháp giải quyết theo từng bước ra sao?",
                        projectName);
                competency = "Tư duy phân tích nguyên nhân gốc rễ và giải quyết bài toán tải lớn";
                keywords = "bottleneck, explain analyze, index, caching, phân trang cursor, elasticsearch";
                answer = "1. Đo lường slow query với EXPLAIN; 2. Đánh index cột tìm kiếm; 3. Thay offset paging bằng cursor/keyset; 4. Caching kết quả phổ biến bằng Redis.";
            }
            case CODE_READING -> {
                content = "Hãy đọc và phân tích đoạn code sau: Một hàm thực hiện gọi 3 APIs bất đồng bộ độc lập nhưng đang dùng await tuần tự từng lời gọi (await API1; await API2; await API3;). Bạn nhận xét gì về thời gian phản hồi tổng thể và sẽ cải tiến đoạn code này thế nào?";
                competency = "Đọc hiểu mã nguồn bất đồng bộ và nhận diện điểm nghẽn hiệu năng";
                keywords = "Promise.all, concurrency, parallel execution, latency reduction";
                answer = "Gọi tuần tự làm tổng thời gian bằng tổng 3 API. Cải tiến dùng Promise.all / CompletableFuture để chạy song song, giảm thời gian xuống bằng API chạy lâu nhất.";
            }
            case DEBUGGING -> {
                content = String.format(
                        "Khi người dùng báo cáo ứng dụng thi thoảng xuất hiện lỗi 500 hoặc bị crash không xác định trong %s nhưng khi bạn test trên môi trường local lại không thể tái hiện được, bạn sẽ sử dụng công cụ và quy trình điều tra log (troubleshooting) như thế nào để tìm ra nguyên nhân?",
                        projectName);
                competency = "Kỹ năng điều tra sự cố, đọc log phân tán và cô lập lỗi sản phẩm";
                keywords = "logging, correlationId, stacktrace, monitoring, Sentry, tái hiện môi trường";
                answer = "Tra cứu log tập trung theo correlation ID hoặc timestamp, kiểm tra sai lệch cấu hình/môi trường giữa prod và local, phân tích stacktrace và bổ sung metric quan sát.";
            }
            case CODING -> {
                content = "Hãy trình bày thuật toán và cách cài đặt một hàm kiểm tra tính hợp lệ của chuỗi dấu ngoặc (chứa '()', '{}', '[]') với độ phức tạp thời gian O(n) và không gian O(n)?";
                competency = "Kỹ năng lập trình thuật toán và cấu trúc dữ liệu Stack";
                keywords = "Stack, LIFO, O(n), mapping bracket, valid parentheses";
                answer = "Sử dụng Stack: gặp ngoặc mở thì push vào stack, gặp ngoặc đóng thì pop phần tử trên đỉnh so sánh khớp loại. Sau khi duyệt hết chuỗi nếu stack rỗng là hợp lệ.";
            }
            case TESTING -> {
                content = "Khi kiểm thử một chức năng chuyển tiền ngân hàng (yêu cầu số dư >= số tiền chuyển + phí, và hạn mức ngày không vượt quá 50 triệu), bạn sẽ áp dụng kỹ thuật Phân tích giá trị biên (Boundary Value Analysis) để thiết kế những test case nào?";
                competency = "Thiết kế test cases theo kỹ thuật Phân tích giá trị biên (BVA)";
                keywords = "Boundary Value Analysis, test case, giá trị biên, số dư, hạn mức";
                answer = "Kiểm tra các giá trị biên: số tiền = 0, số tiền = 1đ, số tiền = số dư - phí (vừa đủ), số tiền = số dư - phí + 1đ (thiếu), chuyển chạm đúng 50tr và 50tr + 1đ.";
            }
            case PROJECT_EXPERIENCE -> {
                content = String.format(
                        "Trong %s (%s) mà bạn đã tham gia, thách thức kỹ thuật lớn nhất bạn từng đối mặt là gì? Quyết định kỹ thuật hoặc giải pháp nào bạn đã đưa ra để vượt qua thử thách đó?",
                        projectName, primaryTech);
                competency = "Kinh nghiệm thực chiến, giải quyết bài toán kỹ thuật trong dự án thực tế";
                questionType = "SITUATIONAL";
                keywords = "thách thức dự án, giải pháp kỹ thuật, đánh đổi kiến trúc, kết quả";
                answer = "Ứng viên cần nêu rõ bối cảnh bài toán, khó khăn phát sinh, cách thức tìm tòi thử nghiệm và kết quả cụ thể đạt được trong dự án.";
            }
            case LEARNING_OWNERSHIP -> {
                content = "Khi được giao tìm hiểu và ứng dụng một công nghệ/thư viện hoàn toàn mới trong dự án mà cả nhóm chưa ai có kinh nghiệm, bạn sẽ tự lên kế hoạch tìm hiểu, đọc tài liệu và chia sẻ lại cho đồng đội như thế nào?";
                competency = "Tinh thần tự học, nghiên cứu độc lập và trách nhiệm sở hữu công việc";
                questionType = "BEHAVIORAL";
                keywords = "tự học, Proof of Concept, tài liệu chính thống, chia sẻ kiến thức, trách nhiệm";
                answer = "Đọc tài liệu official, xây dựng bản PoC nhỏ để thử nghiệm tính khả thi, ghi chép tài liệu tóm tắt và trình bày lại cho nhóm để cùng thống nhất hướng đi.";
            }
        }

        return GeneratedQuestionDto.builder()
                .module(module.name())
                .competency(competency)
                .content(content)
                .questionType(questionType)
                .category(primaryTech)
                .difficulty(l.contains("INTERN") ? "CƠ BẢN" : "TRUNG BÌNH")
                .expectedKeywords(keywords)
                .sampleAnswer(answer)
                .rubric(rubric)
                .estimatedDurationMinutes(duration)
                .source("LLM_GENERATED")
                .build();
    }

    private List<GeneratedQuestionDto> getFallbackScenarioAndBehavioralQuestions(
            String position,
            String level,
            List<String> techStacks,
            List<String> detectedProjects) {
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
                    stackContext, projectContext);
            situationalCat = "Xử lý sự cố Database & Tắc nghẽn Connection Pool";
            situationalKeywords = "connection pool, HikariCP, slow query, indexing, caching, Redis, read-replica, rate limiting";

            behavioralContent = String.format(
                    "Trong quá trình phát triển %s, hãy chia sẻ một tình huống bạn gặp bất đồng quan điểm kỹ thuật với thành viên trong nhóm (hoặc với team Frontend về cấu trúc REST API/Database Schema). Bạn đã lắng nghe, trao đổi và cùng team đi đến giải pháp thống nhất theo mô hình STAR như thế nào?",
                    projectContext);
            behavioralCat = "Làm việc nhóm & Xử lý bất đồng API/Schema (STAR)";
            behavioralKeywords = "STAR, trao đổi, tôn trọng, giải pháp tối ưu, API contract, kết quả";
        } else if (p.contains("MOBILE")) {
            situationalContent = String.format(
                    "Khi phát triển ứng dụng di động (%s) cho %s, người dùng phản ánh ứng dụng bị giật lag, tụt khung hình (frame drop) khi cuộn danh sách dài và thi thoảng bị hệ điều hành tắt đột ngột (crash do Out of Memory). Bạn sẽ dùng công cụ gì (Profiler/DevTools) và áp dụng giải pháp nào để tối ưu hiệu năng và tránh rò rỉ bộ nhớ?",
                    stackContext, projectContext);
            situationalCat = "Tối ưu hiệu năng Mobile & Xử lý rò rỉ bộ nhớ";
            situationalKeywords = "profiler, memory leak, flatlist optimization, lazy load, recycle view, FPS";

            behavioralContent = String.format(
                    "Hãy chia sẻ một tình huống khi bạn phối hợp làm việc nhóm trong %s: Khi deadline phát hành app đến gần nhưng phía Backend thay đổi cấu trúc dữ liệu hoặc API bị chậm, bạn đã chủ động phối hợp với team giải quyết trở ngại này theo mô hình STAR ra sao?",
                    projectContext);
            behavioralCat = "Phối hợp liên phòng ban & Xử lý Deadline Mobile (STAR)";
            behavioralKeywords = "STAR, giao tiếp, mock data, fallback UI, offline mode, kết quả";
        } else if (p.contains("DEVOPS") || p.contains("CLOUD")) {
            situationalContent = String.format(
                    "Trong môi trường triển khai của %s, khi một dịch vụ trọng yếu chạy trên cụm Kubernetes liên tục rơi vào trạng thái CrashLoopBackOff hoặc bị OOMKilled ngay sau khi deploy bản cập nhật mới, quy trình cô lập nguyên nhân (troubleshooting) và rollback an toàn của bạn diễn ra như thế nào?",
                    projectContext);
            situationalCat = "Xử lý sự cố Cluster & Container CrashLoopBackOff";
            situationalKeywords = "kubectl logs, describe pod, OOMKilled, resource limits, rollback, canary";

            behavioralContent = "Hãy kể về một tình huống bạn phải phối hợp giữa đội ngũ Lập trình (Dev) và Vận hành (Ops) để giải quyết một sự cố production khẩn cấp. Bạn đã giữ bình tĩnh và điều phối giải quyết theo mô hình STAR như thế nào?";
            behavioralCat = "Phối hợp Dev-Ops & Ứng phó sự cố Production (STAR)";
            behavioralKeywords = "STAR, bình tĩnh, post-mortem, thông tin thông suốt, khắc phục";
        } else if (p.contains("AI") || p.contains("DATA")) {
            situationalContent = String.format(
                    "Khi đưa mô hình trong %s (%s) lên môi trường production phục vụ người dùng thực tế, thời gian phản hồi (latency) của mô hình bị cao đột biến và đôi khi gặp lỗi CUDA Out Of Memory. Bạn sẽ dùng các kỹ thuật gì (quantization, batching, caching, asynchronous processing) để khắc phục?",
                    projectContext, stackContext);
            situationalCat = "Tối ưu thời gian suy luận AI & Xử lý CUDA OOM";
            situationalKeywords = "quantization, batching, ONNX, TensorRT, caching, GPU memory, latency";

            behavioralContent = "Trong dự án AI, khi có sự mâu thuẫn giữa yêu cầu nghiệp vụ của Product Owner (cần mô hình chạy cực nhanh) và độ chính xác của mô hình, bạn đã trao đổi, giải thích và dung hòa bài toán đánh đổi (trade-off) này theo mô hình STAR ra sao?";
            behavioralCat = "Thuyết phục đánh đổi kỹ thuật & Làm việc nhóm (STAR)";
            behavioralKeywords = "STAR, trade-off, số liệu trực quan, thống nhất mục tiêu, kết quả";
        } else {
            // Mặc định FRONTEND_DEVELOPER hoặc FULLSTACK
            situationalContent = String.format(
                    "Trong quá trình phát triển giao diện (%s) cho %s, người dùng phản ánh trang web bị giật lag, các component bị re-render vô tận khi tương tác với dữ liệu lớn, đồng thời layout bị vỡ (Layout Shift - CLS) trên trình duyệt di động. Bạn sẽ dùng Chrome DevTools/Profiler và những giải pháp kỹ thuật nào để cô lập và xử lý triệt để?",
                    stackContext, projectContext);
            situationalCat = "Xử lý giật lag giao diện & Layout Shift (CLS)";
            situationalKeywords = "DevTools, Profiler, re-render, memoization, CLS, memory leak, cleanup";

            behavioralContent = String.format(
                    "Trong quá trình xây dựng %s, hãy chia sẻ một tình huống bạn có sự bất đồng quan điểm với UI/UX Designer (về tính khả thi kỹ thuật của thiết kế) hoặc với Backend Developer (về định dạng dữ liệu trả về). Bạn đã trao đổi, tiếp nhận phản hồi và giải quyết vấn đề theo mô hình STAR như thế nào?",
                    projectContext);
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
                        .build());
    }

    private List<GeneratedQuestionDto> getFallbackInitialQuestions(String position, String level, String skills) {
        String p = position != null ? position.toUpperCase() : "FRONTEND";
        List<String> techList = (skills != null && !skills.isBlank()) ? List.of(skills.split("[,; ]+")) : List.of();
        List<GeneratedQuestionDto> scenario = getFallbackScenarioAndBehavioralQuestions(position, level, techList,
                List.of());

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

        boolean isIntern = level != null && level.toUpperCase().contains("INTERN");
        if (isIntern) {
            return List.of(
                    GeneratedQuestionDto.builder()
                            .orderIndex(1)
                            .content(String.format(
                                    "Xin chào! Hãy giới thiệu ngắn gọn về bản thân, các dự án và kỹ năng %s nổi bật của bạn.",
                                    skills))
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
                            .build());
        }

        return List.of(
                GeneratedQuestionDto.builder()
                        .orderIndex(1)
                        .content(String.format(
                                "Xin chào! Hãy giới thiệu ngắn gọn về bản thân, các dự án và kỹ năng %s nổi bật của bạn.",
                                skills))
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
                        .build());
    }

    private AnswerEvaluationResult evaluateAnswerFallback(String position, String level, String questionText,
            String answerText, boolean isFollowUp,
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
                    .feedback(
                            "Ứng viên chưa nắm được khái niệm này. Cần chủ động ôn tập kỹ lý thuyết và thực hành thêm.")
                    .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail
                            : "Nên chuẩn bị kỹ các khái niệm cốt lõi cho vị trí " + position + " (" + level + ").")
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
                    .feedback(
                            "Câu trả lời quá cụt ngủn (dưới 6 từ). Bạn chỉ nêu được tên gọi mà chưa giải thích bản chất, nguyên lý hoạt động hay cách áp dụng thực tế.")
                    .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail
                            : "Nên giải thích rõ cơ chế và ví dụ thực tế.")
                    .followUpQuestion(null)
                    .hasFollowUp(false)
                    .build();
        }

        // Phạt câu trả lời quá ngắn (< 16 từ, chỉ khoảng 1 câu đơn giản)
        if (wordCount < 16) {
            float shortScore = isFresher ? 32.0f : 40.0f;
            return AnswerEvaluationResult.builder()
                    .score(shortScore)
                    .feedback(
                            "Câu trả lời quá ngắn và sơ sài (chỉ khoảng 1 câu). Để đạt điểm khá, bạn cần phân tích sâu hơn về cơ chế hoạt động và cách thức áp dụng vào dự án thực tế.")
                    .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail
                            : "Nên giải thích rõ cơ chế và ví dụ thực tế.")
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
                "the", "and", "for", "with", "this", "that", "from", "are", "can", "how");

        if (!combinedBareme.isBlank()) {
            String[] rawTokens = combinedBareme
                    .replaceAll("[^a-zA-Z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\\s#+.]",
                            " ")
                    .split("\\s+");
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
        List<String> coreTechKeywords = List.of("redis", "cache", "database", "sql", "query", "index", "api", "rest",
                "docker", "spring", "react", "hook", "component", "state", "async", "await", "promise");
        for (String ctk : coreTechKeywords) {
            if (lowerAns.contains(ctk)
                    && (groundTruthDetail == null || groundTruthDetail.isBlank() || combinedBareme.contains(ctk))) {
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
            // Câu hỏi nâng cao: Nếu trả lời >= 70.0f tốt thì có thể hỏi sâu tiếp, còn <
            // 70.0f thì dừng để quay về câu nền tảng
            if (score >= 70.0f && wordCount >= 35) {
                followUp = "Bạn có thể phân tích thêm một trường hợp lỗi biên (edge case) phức tạp mà bạn từng xử lý với kiến trúc này không?";
            } else {
                followUp = null;
            }
        }

        String fallbackPolish = groundTruthDetail != null && !groundTruthDetail.isBlank()
                ? groundTruthDetail
                : "Để trả lời trọn vẹn, bạn nên mở đầu bằng định nghĩa bản chất kỹ thuật, phân tích luồng vận hành ngầm và đưa ra một tình huống ứng dụng thực tế trong dự án.";
        String fallbackImprovements = "Bổ sung cấu trúc 3 phần (Định nghĩa -> Bản chất/Cơ chế -> Ứng dụng thực tế) và sử dụng các thuật ngữ chuyên môn cốt lõi.";

        return AnswerEvaluationResult.builder()
                .score(score)
                .feedback(feedback)
                .suggestedAnswer(groundTruthDetail != null && !groundTruthDetail.isBlank() ? groundTruthDetail
                        : "Câu trả lời tối ưu nên giải thích rõ nguyên lý hoạt động, cách ứng dụng trong dự án và các trường hợp lỗi thường gặp.")
                .polishedAnswer(fallbackPolish)
                .keyImprovements(fallbackImprovements)
                .followUpQuestion(followUp)
                .hasFollowUp(followUp != null)
                .build();
    }

    private boolean isAnsweredLog(InterviewLogEntry l) {
        return l != null
                && l.getAnswerText() != null
                && !l.getAnswerText().isBlank()
                && !l.getAnswerText().equals(InterviewLogEntry.SKIPPED_ANSWER_TEXT)
                && !l.getAnswerText().equalsIgnoreCase("Chưa trả lời")
                && !l.getAnswerText().equalsIgnoreCase("Chưa nhận được câu trả lời từ ứng viên.");
    }

    private boolean isProblemSolvingLog(InterviewLogEntry l) {
        String type = l.getQuestionType() != null ? l.getQuestionType().toUpperCase() : "";
        String mod = l.getModule() != null ? l.getModule().toUpperCase() : "";
        return type.contains("SITUATIONAL")
                || mod.contains("PROBLEM_SOLVING")
                || mod.contains("DEBUGGING");
    }

    private boolean isCommunicationLog(InterviewLogEntry l) {
        String type = l.getQuestionType() != null ? l.getQuestionType().toUpperCase() : "";
        String mod = l.getModule() != null ? l.getModule().toUpperCase() : "";
        return type.contains("BEHAVIORAL")
                || type.contains("WARM_UP")
                || type.contains("GREETING")
                || type.contains("WRAP_UP")
                || mod.contains("LEARNING_OWNERSHIP");
    }

    private InterviewReportResult generateFinalReportFallback(String position, String level,
            List<InterviewLogEntry> logs, float focusScore, float attireScore) {
        float techSum = 0;
        int techCount = 0;

        float probSum = 0;
        int probCount = 0;

        float commSum = 0;
        int commCount = 0;

        float totalScore = 0;
        int answeredCount = 0;
        int nonWarmUpAnsweredCount = 0;

        if (logs != null && !logs.isEmpty()) {
            for (InterviewLogEntry l : logs) {
                float s = l.getScore() != null ? l.getScore() : 0.0f;
                totalScore += s;
                String type = l.getQuestionType() != null ? l.getQuestionType().toUpperCase() : "";
                if (isAnsweredLog(l)) {
                    answeredCount++;
                    if (!type.contains("WARM_UP") && !type.contains("GREETING")) {
                        nonWarmUpAnsweredCount++;
                    }
                }

                if (isProblemSolvingLog(l)) {
                    probSum += s;
                    probCount++;
                } else if (isCommunicationLog(l)) {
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
        float problemSolvingScore = probCount > 0 ? (probSum / probCount)
                : (techCount > 0 ? technicalScore : generalAvg);
        float communicationScore = commCount > 0 ? (commSum / commCount)
                : (techCount > 0 ? technicalScore : generalAvg);
        if (nonWarmUpAnsweredCount == 0 && logs != null && logs.size() > 1) {
            communicationScore = communicationScore * ((float) answeredCount / logs.size());
        }

        technicalScore = Math.round(technicalScore * 10.0f) / 10.0f;
        problemSolvingScore = Math.round(problemSolvingScore * 10.0f) / 10.0f;
        communicationScore = Math.round(communicationScore * 10.0f) / 10.0f;

        // Tính điểm tổng thể có trọng số cụ thể và minh bạch
        float weightedOverall;
        if (focusScore > 0.0f || attireScore > 0.0f) {
            weightedOverall = technicalScore * 0.45f + problemSolvingScore * 0.25f + communicationScore * 0.15f
                    + focusScore * 0.075f + attireScore * 0.075f;
        } else {
            weightedOverall = technicalScore * 0.50f + problemSolvingScore * 0.30f + communicationScore * 0.20f;
        }
        float overallScore = Math.round(weightedOverall * 10.0f) / 10.0f;

        String rec = overallScore >= 85.0f ? "STRONG_HIRE"
                : (overallScore >= 70.0f ? "HIRE" : (overallScore >= 50.0f ? "TRAIN_MORE" : "NO_HIRE"));
        String summary = overallScore >= 70.0f
                ? String.format(
                        "Ứng viên thể hiện hiểu biết tốt về các kỹ năng cốt lõi cho vị trí %s (%s). Có tinh thần học hỏi cao và phong thái tự tin.",
                        position, level)
                : String.format(
                        "Ứng viên còn thiếu sót nhiều kiến thức nền tảng quan trọng cho vị trí %s (%s). Cần dành thời gian ôn tập và bổ sung kiến thức kỹ thuật.",
                        position, level);

        List<String> techDetails = technicalScore >= 75
                ? List.of("Nắm chắc các khái niệm nền tảng và best practices chuyên môn.",
                        "Khả năng liên hệ kiến thức với các bài toán thực tế tự tin.")
                : (technicalScore >= 50
                        ? List.of("Nắm được khái niệm cơ bản nhưng còn lúng túng khi giải thích sâu.",
                                "Có tư duy công nghệ đúng đắn nhưng thiếu dẫn chứng thực chiến.")
                        : List.of("Hổng kiến thức nền tảng trọng tâm của vị trí ứng tuyển.",
                                "Chưa trình bày được giải pháp kỹ thuật cụ thể cho câu hỏi."));

        String techTip = technicalScore >= 70
                ? "Tiếp tục đào sâu vào kiến trúc hệ thống và tối ưu hiệu năng."
                : "Ưu tiên ôn tập theo lộ trình Flashcards và làm lại các bài Quiz chuyên môn.";

        List<String> probDetails = problemSolvingScore >= 75
                ? List.of("Tiếp cận bài toán có phương pháp, biết phân tách vấn đề.",
                        "Tư duy logic nhạy bén, phản xạ tốt trước câu hỏi đổi yêu cầu.")
                : (problemSolvingScore >= 50
                        ? List.of("Đưa ra được hướng giải quyết nhưng chưa tính hết các edge cases.",
                                "Giải pháp xử lý được phần ngọn nhưng chưa đào sâu root cause.")
                        : List.of("Lúng túng khi tiếp nhận đề bài, chưa có quy trình phân tích.",
                                "Giải pháp đưa ra còn mơ hồ hoặc chưa khả thi trong thực tế."));

        String probTip = problemSolvingScore >= 70
                ? "Rèn luyện thêm kỹ năng thiết kế hệ thống chịu tải cao."
                : "Hãy áp dụng mô hình STAR hoặc phương pháp 5 Whys khi đối mặt với tình huống hóc búa.";

        List<String> commDetails = communicationScore >= 75
                ? List.of("Trình bày mạch lạc, tự tin và phát âm rõ ràng.",
                        "Cấu trúc câu trả lời logic, tập trung vào trọng tâm.")
                : (communicationScore >= 50
                        ? List.of("Diễn đạt đôi chỗ còn dài dòng hoặc dùng nhiều từ đệm.",
                                "Chưa biết cách tóm lược ý chính khi trả lời câu hỏi rộng.")
                        : List.of("Câu trả lời thiếu cấu trúc rõ ràng, diễn đạt còn ấp úng.",
                                "Khả năng giải thích khái niệm phức tạp một cách đơn giản còn yếu."));

        String commTip = communicationScore >= 70
                ? "Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực."
                : "Áp dụng nguyên tắc 'Kết luận trước - Diễn giải sau' để câu trả lời luôn sắc bén.";

        List<String> focDetails = Collections.emptyList();
        String focTip = null;
        if (focusScore > 0.0f) {
            focDetails = focusScore >= 75
                    ? List.of("Duy trì giao tiếp bằng mắt trực diện với camera tự nhiên, ổn định.",
                            "Ít đảo mắt hoặc phân tâm bởi các yếu tố bên ngoài.")
                    : List.of("Thỉnh thoảng nhìn lệch khỏi camera hoặc nhìn xuống trong lúc trả lời.",
                            "Độ tập trung có xu hướng giảm nhẹ về cuối câu hỏi dài.");
            focTip = focusScore >= 75
                    ? "Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại."
                    : "Đặt camera ngang tầm mắt và dán điểm đánh dấu nhỏ cạnh webcam để dễ định hình ánh nhìn.";
        }

        List<String> attDetails = Collections.emptyList();
        String attTip = null;
        if (attireScore > 0.0f) {
            attDetails = attireScore >= 75
                    ? List.of("Trang phục lịch sự, chỉnh chu phù hợp với môi trường công nghệ.",
                            "Tư thế ngồi thẳng thắn, góc máy quay ngang tầm mắt, đủ sáng.")
                    : List.of("Trang phục ở mức chấp nhận được, có thể nâng cấp thêm tính chuyên nghiệp.",
                            "Ánh sáng phòng hơi tối khiến khung hình chưa thật sự rõ nét.");
            attTip = attireScore >= 75
                    ? "Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng."
                    : "Cải thiện nguồn sáng chiếu trực diện vào khuôn mặt và ngồi vững vàng trong suốt buổi.";
        }

        return InterviewReportResult.builder()
                .overallScore(overallScore)
                .technicalScore(technicalScore)
                .problemSolvingScore(problemSolvingScore)
                .communicationScore(communicationScore)
                .recommendation(rec)
                .overallSummary(summary)
                .strengths(overallScore >= 60.0f ? List.of("Nắm được một số khái niệm cơ bản", "Giao tiếp rõ ràng")
                        : List.of("Thái độ cầu tiến, trung thực"))
                .weaknesses(overallScore < 60.0f
                        ? List.of("Thiếu hụt kiến thức kỹ thuật trọng tâm", "Chưa trả lời được các câu hỏi chuyên môn")
                        : List.of("Cần đào sâu hơn các trường hợp nâng cao"))
                .technicalDetails(techDetails)
                .technicalTip(techTip)
                .problemSolvingDetails(probDetails)
                .problemSolvingTip(probTip)
                .communicationDetails(commDetails)
                .communicationTip(commTip)
                .focusDetails(focDetails)
                .focusTip(focTip)
                .attireDetails(attDetails)
                .attireTip(attTip)
                .starBreakdown(List.of(
                        "Situation: Đã ghi nhận các câu hỏi phỏng vấn theo lộ trình.",
                        "Task: Bài toán kỹ thuật thực tế cho cấp độ " + level + ".",
                        "Action: Trả lời đối chiếu với ngân hàng câu hỏi chuẩn.",
                        "Result: Điểm tổng hợp đạt " + overallScore + "/100 (Chuyên môn: " + technicalScore
                                + ", Xử lý tình huống: " + problemSolvingScore + ", Lập luận: " + communicationScore
                                + ")."))
                .actionPlan(List.of("Ôn luyện lại toàn bộ bộ câu hỏi phỏng vấn của vị trí " + position,
                        "Làm bài tập Quiz và Flashcards trên hệ thống",
                        "Thực hành giải thích nguyên lý theo cấu trúc STAR"))
                .build();
    }

    private JsonNode parseJsonSafely(String text) {
        if (text == null || text.isBlank())
            return null;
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
        if (node == null || !node.isArray())
            return Collections.emptyList();
        List<String> list = new ArrayList<>();
        for (JsonNode n : node) {
            if (n.isTextual()) {
                list.add(n.asText());
            }
        }
        return list;
    }
}
