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
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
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
        throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE,
                "Hiện chưa kết nối được dịch vụ AI, vui lòng thử lại sau ít phút.");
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
            log.error(">>> [InterviewAiEngine] LLM quá hạn 5s khi tạo câu hỏi ban đầu.");
        } catch (Exception e) {
            log.error(">>> [InterviewAiEngine] LLM generateInitialQuestions gặp sự cố: {}", e.getMessage());
        }

        throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE,
                "Dịch vụ AI tạo câu hỏi hiện không khả dụng, vui lòng thử lại sau.");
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
            log.error(">>> [InterviewAiEngine] LLM quá hạn 10s khi chấm câu trả lời.");
        } catch (Exception e) {
            log.error(">>> [InterviewAiEngine] LLM evaluateAnswer gặp sự cố: {}", e.getMessage());
        }

        throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE,
                "Dịch vụ AI chấm điểm hiện không khả dụng, vui lòng thử lại sau.");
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
            log.error(">>> [InterviewAiEngine] LLM generateFinalReport gặp sự cố: {}", e.getMessage());
        }

        throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE,
                "Dịch vụ AI tổng hợp báo cáo hiện không khả dụng, vui lòng thử lại sau.");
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
            log.error(">>> [InterviewAiEngine] LLM quá hạn 5s khi tạo câu hỏi tình huống.");
        } catch (Exception e) {
            log.error(">>> [InterviewAiEngine] LLM generateScenarioAndBehavioralQuestions gặp sự cố: {}", e.getMessage());
        }

        throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE,
                "Dịch vụ AI tạo câu hỏi tình huống hiện không khả dụng, vui lòng thử lại sau.");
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
            log.error(">>> [InterviewAiEngine] LLM quá hạn 8s khi sinh câu hỏi theo module.");
        } catch (Exception e) {
            log.error(">>> [InterviewAiEngine] LLM generateMissingModuleQuestions gặp sự cố: {}", e.getMessage());
        }

        throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE,
                "Dịch vụ AI sinh câu hỏi theo module hiện không khả dụng, vui lòng thử lại sau.");
    }

    private boolean isAnsweredLog(InterviewLogEntry entry) {
        if (entry == null || entry.getAnswerText() == null) return false;
        String ans = entry.getAnswerText().trim();
        return !ans.isBlank() && !InterviewLogEntry.SKIPPED_ANSWER_TEXT.equals(ans);
    }

    private boolean isProblemSolvingLog(InterviewLogEntry entry) {
        if (entry == null || entry.getQuestionType() == null) return false;
        String t = entry.getQuestionType().trim().toUpperCase();
        return "SITUATIONAL".equals(t) || "CODING".equals(t);
    }

    private boolean isCommunicationLog(InterviewLogEntry entry) {
        if (entry == null || entry.getQuestionType() == null) return false;
        String t = entry.getQuestionType().trim().toUpperCase();
        return "BEHAVIORAL".equals(t) || "WARM_UP".equals(t);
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
