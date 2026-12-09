package com.devready.ai.service.impl;

import com.devready.ai.service.AiService;
import com.devready.ai.service.AiTask;
import com.devready.ai.service.AiTool;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * AI Service implementation, thứ tự provider mặc định:
 * 1. Google Gemini Cloud API (GEMINI_API_KEY + GEMINI_MODEL)
 * 2. Groq Cloud API (GROQ_API_KEY + GROQ_MODEL)
 * 3. Ollama Local (OLLAMA_BASE_URL + OLLAMA_MODEL)
 * AI_PROVIDER chọn provider được thử đầu tiên, các provider còn lại giữ thứ tự trên.
 * API key và tên model chỉ đọc từ biến môi trường. Provider nào thiếu cấu hình sẽ bị bỏ qua.
 * Từng khâu ({@link AiTask}) có thể khai báo chuỗi "provider:model,provider:model" (ai.routes.*).
 * Chuỗi này được thử trước, thứ tự mặc định ở trên làm dự phòng.
 */
@Slf4j
@Service
public class AiServiceImpl implements AiService {

    private static final String GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";
    private static final String GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

    private enum Provider {
        GEMINI("Gemini"), GROQ("Groq"), OLLAMA("Ollama");

        final String label;

        Provider(String label) {
            this.label = label;
        }
    }

    private static final List<Provider> DEFAULT_ORDER = List.of(Provider.GEMINI, Provider.GROQ, Provider.OLLAMA);

    private final ObjectMapper objectMapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
            .configure(DeserializationFeature.ACCEPT_SINGLE_VALUE_AS_ARRAY, true)
            .configure(DeserializationFeature.ACCEPT_EMPTY_STRING_AS_NULL_OBJECT, true);

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${ai.provider:gemini}")
    private String preferredProvider;

    @Value("${ai.log-raw-response:false}")
    private boolean logRawResponse;

    @Value("${gemini.api-key:}")
    private String geminiApiKey;

    @Value("${gemini.model:}")
    private String geminiModel;

    @Value("${groq.api-key:}")
    private String groqApiKey;

    @Value("${groq.model:}")
    private String groqModel;

    @Value("${spring.ai.ollama.base-url:${OLLAMA_BASE_URL:}}")
    private String ollamaBaseUrl;

    @Value("${spring.ai.ollama.chat.options.model:${OLLAMA_MODEL:}}")
    private String ollamaModel;

    @Value("${ai.routes.answer-evaluation:}")
    private String answerEvaluationRoute;

    @Value("${ai.routes.question-generation:}")
    private String questionGenerationRoute;

    @Value("${ai.routes.final-report:}")
    private String finalReportRoute;

    private record Target(Provider provider, String model) {
        @Override
        public String toString() {
            return provider.label + "(" + model + ")";
        }
    }

    private List<Provider> providerOrder = DEFAULT_ORDER;

    private final Map<AiTask, List<Target>> routes = new EnumMap<>(AiTask.class);

    @PostConstruct
    void init() {
        providerOrder = resolveProviderOrder();
        routes.put(AiTask.ANSWER_EVALUATION, parseRoute(AiTask.ANSWER_EVALUATION, answerEvaluationRoute));
        routes.put(AiTask.QUESTION_GENERATION, parseRoute(AiTask.QUESTION_GENERATION, questionGenerationRoute));
        routes.put(AiTask.FINAL_REPORT, parseRoute(AiTask.FINAL_REPORT, finalReportRoute));
        List<String> summary = new ArrayList<>();
        for (Provider p : providerOrder) {
            String missing = missingConfig(defaultTarget(p));
            summary.add(missing == null
                    ? p.label + "(" + modelOf(p) + ")"
                    : p.label + "(thiếu " + missing + ")");
        }
        log.info(">>> [AiService] Thứ tự provider: {} | log raw response={}",
                String.join(" -> ", summary), logRawResponse);
        routes.forEach((task, targets) -> {
            if (!targets.isEmpty()) {
                log.info(">>> [AiService] Khâu {}: {}", task, labels(chainFor(task)));
            }
        });
    }

    // ---------------------------------------------------------------------------------
    // Cấu hình provider
    // ---------------------------------------------------------------------------------

    private List<Provider> resolveProviderOrder() {
        String pref = preferredProvider == null ? "" : preferredProvider.trim().toUpperCase(Locale.ROOT);
        if (pref.isEmpty()) {
            return DEFAULT_ORDER;
        }
        Provider first;
        try {
            first = Provider.valueOf(pref);
        } catch (IllegalArgumentException e) {
            log.warn(">>> [AiService] AI_PROVIDER='{}' không hợp lệ (chỉ nhận gemini | groq | ollama), dùng thứ tự mặc định",
                    preferredProvider);
            return DEFAULT_ORDER;
        }
        List<Provider> order = new ArrayList<>();
        order.add(first);
        for (Provider p : DEFAULT_ORDER) {
            if (p != first) {
                order.add(p);
            }
        }
        return List.copyOf(order);
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private String modelOf(Provider p) {
        String model = switch (p) {
            case GEMINI -> geminiModel;
            case GROQ -> groqModel;
            case OLLAMA -> ollamaModel;
        };
        return isBlank(model) ? null : model.trim();
    }

    private List<Target> parseRoute(AiTask task, String route) {
        if (isBlank(route)) {
            return List.of();
        }
        List<Target> targets = new ArrayList<>();
        for (String item : route.split(",")) {
            // Chỉ tách ở dấu ':' đầu tiên vì tên model Ollama cũng có ':' (llama3:8b)
            String[] parts = item.trim().split(":", 2);
            Provider provider = null;
            for (Provider p : Provider.values()) {
                if (p.name().equalsIgnoreCase(parts[0].trim())) {
                    provider = p;
                }
            }
            if (provider == null || parts.length < 2 || isBlank(parts[1])) {
                log.warn(">>> [AiService] Khâu {}: bỏ qua mục '{}', cần dạng provider:model", task, item.trim());
                continue;
            }
            targets.add(new Target(provider, parts[1].trim()));
        }
        return List.copyOf(targets);
    }

    private Target defaultTarget(Provider p) {
        return new Target(p, modelOf(p));
    }

    /** Model riêng của khâu đứng trước, thứ tự mặc định làm dự phòng, không lặp lại. */
    private List<Target> chainFor(AiTask task) {
        LinkedHashSet<Target> chain = new LinkedHashSet<>(routes.getOrDefault(task, List.of()));
        for (Provider p : providerOrder) {
            chain.add(defaultTarget(p));
        }
        return List.copyOf(chain);
    }

    /**
     * Trả về tên các biến môi trường còn thiếu của provider, hoặc null nếu đã đủ cấu hình.
     */
    private String missingConfig(Target target) {
        Provider p = target.provider();
        List<String> missing = new ArrayList<>();
        switch (p) {
            case GEMINI -> {
                if (isBlank(geminiApiKey)) missing.add("GEMINI_API_KEY");
                if (isBlank(target.model())) missing.add("GEMINI_MODEL");
            }
            case GROQ -> {
                if (isBlank(groqApiKey)) missing.add("GROQ_API_KEY");
                if (isBlank(target.model())) missing.add("GROQ_MODEL");
            }
            case OLLAMA -> {
                if (isBlank(ollamaBaseUrl)) missing.add("OLLAMA_BASE_URL");
                if (isBlank(target.model())) missing.add("OLLAMA_MODEL");
            }
        }
        return missing.isEmpty() ? null : String.join(", ", missing);
    }

    private String nextLabel(List<Target> chain, int index) {
        return index + 1 < chain.size() ? chain.get(index + 1).toString() : "hết provider";
    }

    @Override
    public boolean isAvailable() {
        LinkedHashSet<Target> targets = new LinkedHashSet<>();
        for (AiTask task : AiTask.values()) {
            targets.addAll(chainFor(task));
        }
        for (Target target : targets) {
            if (missingConfig(target) != null) {
                continue;
            }
            if (target.provider() != Provider.OLLAMA || isOllamaReachable()) {
                return true;
            }
        }
        return false;
    }

    private boolean isOllamaReachable() {
        if (isBlank(ollamaBaseUrl)) {
            return false;
        }
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(ollamaBaseUrl.trim() + "/api/tags"))
                    .timeout(Duration.ofSeconds(3))
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return res.statusCode() == 200;
        } catch (Exception e) {
            return false;
        }
    }

    // ---------------------------------------------------------------------------------
    // Public API
    // ---------------------------------------------------------------------------------

    @Override
    public String generateContent(String systemPrompt, String userPrompt) {
        return generateContent(AiTask.DEFAULT, systemPrompt, userPrompt);
    }

    @Override
    public String generateContent(AiTask task, String systemPrompt, String userPrompt) {
        List<Target> order = chainFor(task);
        for (int i = 0; i < order.size(); i++) {
            Target target = order.get(i);
            Provider p = target.provider();
            String missing = missingConfig(target);
            if (missing != null) {
                log.info(">>> [AiService] Bỏ qua {} (thiếu biến môi trường {}) -> {}", p.label, missing, nextLabel(order, i));
                continue;
            }
            String model = target.model();
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService] Gọi provider={} | model={} | mode=TEXT", p.label, model);
                String result = callProvider(target, systemPrompt, userPrompt, false);
                if (!isBlank(result)) {
                    log.info(">>> [AiService] Thành công provider={} | model={} | {}ms",
                            p.label, model, System.currentTimeMillis() - startMs);
                    return result;
                }
                log.warn(">>> [AiService] provider={} (model={}) trả về rỗng -> Fallback sang {}",
                        p.label, model, nextLabel(order, i));
            } catch (Exception e) {
                log.warn(">>> [AiService] provider={} (model={}) lỗi: {} -> Fallback sang {}",
                        p.label, model, e.getMessage(), nextLabel(order, i));
            }
        }
        log.error(">>> [AiService] Không provider nào phản hồi được (thứ tự: {})", labels(order));
        return "";
    }

    @Override
    public String generateWithTools(String systemPrompt, String userPrompt, List<AiTool> tools) {
        return generateWithTools(AiTask.DEFAULT, systemPrompt, userPrompt, tools);
    }

    @Override
    public String generateWithTools(AiTask task, String systemPrompt, String userPrompt, List<AiTool> tools) {
        if (tools == null || tools.isEmpty()) {
            return generateContent(task, systemPrompt, userPrompt);
        }

        Map<String, AiTool> toolRegistry = new LinkedHashMap<>();
        for (AiTool t : tools) {
            if (t != null && !isBlank(t.name())) {
                toolRegistry.put(t.name(), t);
            }
        }
        if (toolRegistry.isEmpty()) {
            return generateContent(task, systemPrompt, userPrompt);
        }

        // Ollama local chưa hỗ trợ tool calling ở đây, chỉ thử các provider cloud theo thứ tự.
        List<Target> order = chainFor(task).stream().filter(t -> t.provider() != Provider.OLLAMA).toList();
        for (int i = 0; i < order.size(); i++) {
            Target target = order.get(i);
            Provider p = target.provider();
            String next = i + 1 < order.size() ? order.get(i + 1).toString() : "generateContent (không tool)";
            String missing = missingConfig(target);
            if (missing != null) {
                log.info(">>> [AiService ToolCalling] Bỏ qua {} (thiếu biến môi trường {}) -> {}", p.label, missing, next);
                continue;
            }
            String model = target.model();
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService ToolCalling] Gọi provider={} | model={} | tools={}",
                        p.label, model, toolRegistry.keySet());
                String result = p == Provider.GEMINI
                        ? callGeminiWithTools(model, systemPrompt, userPrompt, toolRegistry)
                        : callGroqWithTools(model, systemPrompt, userPrompt, toolRegistry);
                if (!isBlank(result)) {
                    log.info(">>> [AiService ToolCalling] Thành công provider={} | model={} | {}ms",
                            p.label, model, System.currentTimeMillis() - startMs);
                    return result;
                }
                log.warn(">>> [AiService ToolCalling] provider={} (model={}) trả về rỗng -> Fallback sang {}",
                        p.label, model, next);
            } catch (Exception e) {
                log.warn(">>> [AiService ToolCalling] provider={} (model={}) lỗi: {} -> Fallback sang {}",
                        p.label, model, e.getMessage(), next);
            }
        }

        return generateContent(task, systemPrompt, userPrompt);
    }

    @Override
    public <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass) {
        return generateStructured(AiTask.DEFAULT, systemPrompt, userPrompt, targetClass);
    }

    @Override
    public <T> T generateStructured(AiTask task, String systemPrompt, String userPrompt, Class<T> targetClass) {
        String target = targetClass.getSimpleName();
        AiTask resolvedTask = task != null ? task : AiTask.DEFAULT;
        List<Target> order = chainFor(resolvedTask);
        for (int i = 0; i < order.size(); i++) {
            Target candidate = order.get(i);
            Provider p = candidate.provider();
            String missing = missingConfig(candidate);
            if (missing != null) {
                log.info(">>> [AiService] Bỏ qua {} (thiếu biến môi trường {}) -> {}", p.label, missing, nextLabel(order, i));
                continue;
            }
            String model = candidate.model();
            long startMs = System.currentTimeMillis();
            String raw;
            try {
                log.info(">>> [AiService] Gọi provider={} | model={} | mode=JSON | target={}", p.label, model, target);
                raw = callProvider(candidate, systemPrompt, userPrompt, true);
            } catch (Exception e) {
                log.warn(">>> [AiService] provider={} (model={}) Structured Output lỗi: {} -> Fallback sang {}",
                        p.label, model, e.getMessage(), nextLabel(order, i));
                continue;
            }
            if (isBlank(raw)) {
                log.warn(">>> [AiService] provider={} (model={}) trả về rỗng (target={}) -> Fallback sang {}",
                        p.label, model, target, nextLabel(order, i));
                continue;
            }
            try {
                T parsed = objectMapper.readValue(cleanJsonString(raw), targetClass);
                if (parsed == null) {
                    throw new IllegalStateException("JSON rỗng sau khi parse");
                }
                log.info(">>> [AiService] Thành công provider={} | model={} | target={} | {}ms",
                        p.label, model, target, System.currentTimeMillis() - startMs);
                return parsed;
            } catch (Exception e) {
                // Log raw ở mức WARN để biết chính xác LLM đã trả lời gì khi parse lỗi.
                log.warn(">>> [AiService] provider={} (model={}) parse JSON sang {} lỗi: {} -> Fallback sang {}\n"
                                + "----- RAW LLM RESPONSE -----\n{}\n----- END RAW -----",
                        p.label, model, target, e.getMessage(), nextLabel(order, i), raw);
            }
        }
        log.error(">>> [AiService] Không thể sinh Structured Output cho lớp {} (thứ tự: {})", target, labels(order));
        return null;
    }

    private String labels(List<Target> chain) {
        return String.join(" -> ", chain.stream().map(Target::toString).toList());
    }

    private String callProvider(Target target, String systemPrompt, String userPrompt, boolean jsonOutput)
            throws Exception {
        String model = target.model();
        return switch (target.provider()) {
            case GEMINI -> doCallGemini(model, systemPrompt, userPrompt, jsonOutput);
            case GROQ -> doCallGroq(model, systemPrompt, userPrompt, jsonOutput);
            case OLLAMA -> callOllamaApi(model, systemPrompt, userPrompt, jsonOutput);
        };
    }

    // ---------------------------------------------------------------------------------
    // Raw response logging
    // ---------------------------------------------------------------------------------

    /**
     * Log nội dung gốc LLM trả về (trước khi parse sang DTO). Bật INFO qua AI_LOG_RAW_RESPONSE=true,
     * nếu tắt thì chỉ hiện ở mức DEBUG.
     */
    private void logRaw(String provider, String model, String mode, String usage, String finishReason, String text) {
        String fmt = ">>> [AiService RAW] provider={} | model={} | mode={} | usage={} | finish={}\n"
                + "----- RAW LLM RESPONSE -----\n{}\n----- END RAW -----";
        Object[] args = { provider, model, mode, usage, finishReason, text };
        if (logRawResponse) {
            log.info(fmt, args);
        } else {
            log.debug(fmt, args);
        }
    }

    private static String geminiUsage(JsonNode root) {
        JsonNode u = root.path("usageMetadata");
        if (u.isMissingNode()) {
            return "n/a";
        }
        return String.format("prompt=%d, output=%d, thinking=%d, total=%d",
                u.path("promptTokenCount").asInt(0),
                u.path("candidatesTokenCount").asInt(0),
                u.path("thoughtsTokenCount").asInt(0),
                u.path("totalTokenCount").asInt(0));
    }

    private static String openAiUsage(JsonNode root) {
        JsonNode u = root.path("usage");
        if (u.isMissingNode()) {
            return "n/a";
        }
        return String.format("prompt=%d, completion=%d, total=%d",
                u.path("prompt_tokens").asInt(0),
                u.path("completion_tokens").asInt(0),
                u.path("total_tokens").asInt(0));
    }

    /**
     * Ghép tất cả text part (bỏ phần "thought") của candidate đầu tiên.
     */
    private static String geminiText(JsonNode root) {
        JsonNode parts = root.path("candidates").path(0).path("content").path("parts");
        if (!parts.isArray()) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        for (JsonNode part : parts) {
            if (part.path("thought").asBoolean(false)) {
                continue;
            }
            JsonNode text = part.path("text");
            if (text.isTextual()) {
                sb.append(text.asText());
            }
        }
        return sb.isEmpty() ? null : sb.toString();
    }

    private static String textOrNull(JsonNode node) {
        return node.isMissingNode() || node.isNull() ? null : node.asText();
    }

    // ---------------------------------------------------------------------------------
    // Gemini
    // ---------------------------------------------------------------------------------

    private HttpRequest geminiRequest(String model, Map<String, Object> body, int timeoutSec) throws Exception {
        return HttpRequest.newBuilder()
                .uri(URI.create(GEMINI_BASE_URL + model + ":generateContent"))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", geminiApiKey.trim())
                .timeout(Duration.ofSeconds(timeoutSec))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();
    }

    private static Map<String, Object> geminiSystemInstruction(String systemPrompt) {
        return Map.of("parts", List.of(Map.of("text", systemPrompt)));
    }

    private String doCallGemini(String model, String systemPrompt, String userPrompt, boolean jsonOutput)
            throws Exception {
        Map<String, Object> generationConfig = new LinkedHashMap<>();
        generationConfig.put("temperature", jsonOutput ? 0.2 : 0.7);
        // Tính cả token suy luận của model; báo cáo cuối dài nên cần dư địa
        generationConfig.put("maxOutputTokens", 16384);
        if (jsonOutput) {
            generationConfig.put("responseMimeType", "application/json");
        }

        Map<String, Object> requestBody = new LinkedHashMap<>();
        if (!isBlank(systemPrompt)) {
            requestBody.put("systemInstruction", geminiSystemInstruction(systemPrompt));
        }
        requestBody.put("contents", List.of(
                Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt != null ? userPrompt : "")))));
        requestBody.put("generationConfig", generationConfig);

        HttpResponse<String> response = httpClient.send(geminiRequest(model, requestBody, 60),
                HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            String reason = response.statusCode() == 429 ? " (vượt quota/rate limit)" : "";
            throw new RuntimeException("Gemini HTTP " + response.statusCode() + reason + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        String text = geminiText(root);
        String finishReason = root.path("candidates").path(0).path("finishReason").asText(
                root.path("promptFeedback").path("blockReason").asText("n/a"));
        logRaw("Gemini", model, jsonOutput ? "JSON" : "TEXT", geminiUsage(root), finishReason, text);
        return text;
    }

    private String callGeminiWithTools(String model, String systemPrompt, String userPrompt,
            Map<String, AiTool> toolRegistry) throws Exception {
        List<Map<String, Object>> fnDeclarations = new ArrayList<>();
        for (AiTool tool : toolRegistry.values()) {
            Map<String, Object> decl = new LinkedHashMap<>();
            decl.put("name", tool.name());
            decl.put("description", tool.description() != null ? tool.description() : "");
            if (tool.parametersSchema() != null && !tool.parametersSchema().isEmpty()) {
                decl.put("parameters", tool.parametersSchema());
            }
            fnDeclarations.add(decl);
        }

        List<Map<String, Object>> contents = new ArrayList<>();
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt != null ? userPrompt : ""))));

        Map<String, Object> reqBody1 = new LinkedHashMap<>();
        if (!isBlank(systemPrompt)) {
            reqBody1.put("systemInstruction", geminiSystemInstruction(systemPrompt));
        }
        reqBody1.put("contents", contents);
        reqBody1.put("tools", List.of(Map.of("functionDeclarations", fnDeclarations)));
        reqBody1.put("generationConfig", Map.of("temperature", 0.2, "maxOutputTokens", 8192));

        HttpResponse<String> res1 = httpClient.send(geminiRequest(model, reqBody1, 45),
                HttpResponse.BodyHandlers.ofString());
        if (res1.statusCode() != 200) {
            throw new RuntimeException("Gemini Tool HTTP " + res1.statusCode() + ": " + res1.body());
        }

        JsonNode root1 = objectMapper.readTree(res1.body());
        JsonNode parts = root1.path("candidates").path(0).path("content").path("parts");
        if (!parts.isArray() || parts.isEmpty()) {
            return null;
        }

        JsonNode fnCall = null;
        for (JsonNode part : parts) {
            if (part.has("functionCall")) {
                fnCall = part.path("functionCall");
                break;
            }
        }
        if (fnCall == null) {
            String text = geminiText(root1);
            logRaw("Gemini", model, "TOOLS", geminiUsage(root1),
                    root1.path("candidates").path(0).path("finishReason").asText("n/a"), text);
            return text;
        }

        String fnName = fnCall.path("name").asText("");
        AiTool matchedTool = toolRegistry.get(fnName);
        log.info(">>> [AiService ToolCalling] Gemini kích hoạt functionCall '{}' với tham số: {}",
                fnName, fnCall.path("args"));
        String toolOutput = matchedTool != null ? matchedTool.executeSafely(fnCall.path("args")) : "{}";

        @SuppressWarnings("unchecked")
        Map<String, Object> modelContent = objectMapper.convertValue(
                root1.path("candidates").path(0).path("content"), Map.class);
        contents.add(modelContent);
        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of(
                        "functionResponse", Map.of(
                                "name", fnName,
                                "response", Map.of("result", toolOutput))))));

        Map<String, Object> reqBody2 = new LinkedHashMap<>(reqBody1);
        reqBody2.put("contents", contents);

        HttpResponse<String> res2 = httpClient.send(geminiRequest(model, reqBody2, 45),
                HttpResponse.BodyHandlers.ofString());
        if (res2.statusCode() != 200) {
            throw new RuntimeException("Gemini Tool Follow-up HTTP " + res2.statusCode() + ": " + res2.body());
        }

        JsonNode root2 = objectMapper.readTree(res2.body());
        String text = geminiText(root2);
        logRaw("Gemini", model, "TOOLS", geminiUsage(root2),
                root2.path("candidates").path(0).path("finishReason").asText("n/a"), text);
        return text;
    }

    // ---------------------------------------------------------------------------------
    // Groq
    // ---------------------------------------------------------------------------------

    private HttpRequest groqRequest(Map<String, Object> body, int timeoutSec) throws Exception {
        return HttpRequest.newBuilder()
                .uri(URI.create(GROQ_CHAT_URL))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey.trim())
                .timeout(Duration.ofSeconds(timeoutSec))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();
    }

    private String doCallGroq(String model, String systemPrompt, String userPrompt, boolean jsonOutput)
            throws Exception {
        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""),
                Map.of("role", "user", "content", userPrompt != null ? userPrompt : "")));
        requestBody.put("temperature", jsonOutput ? 0.2 : 0.7);
        if (jsonOutput) {
            requestBody.put("response_format", Map.of("type", "json_object"));
        }

        HttpResponse<String> response = httpClient.send(groqRequest(requestBody, 60),
                HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            log.debug(">>> [AiService] Groq error body: {}", response.body());
            String reason = response.statusCode() == 429 ? "vượt giới hạn token/request" : "xem log DEBUG";
            throw new RuntimeException("Groq HTTP " + response.statusCode() + " (" + reason + ")");
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode choice = root.path("choices").path(0);
        String text = textOrNull(choice.path("message").path("content"));
        logRaw("Groq", model, jsonOutput ? "JSON" : "TEXT", openAiUsage(root),
                choice.path("finish_reason").asText("n/a"), text);
        return text;
    }

    private String callGroqWithTools(String model, String systemPrompt, String userPrompt,
            Map<String, AiTool> toolRegistry) throws Exception {
        List<Map<String, Object>> toolSpecs = new ArrayList<>();
        for (AiTool tool : toolRegistry.values()) {
            Map<String, Object> fnSpec = new LinkedHashMap<>();
            fnSpec.put("name", tool.name());
            fnSpec.put("description", tool.description() != null ? tool.description() : "");
            fnSpec.put("parameters", tool.parametersSchema() != null ? tool.parametersSchema()
                    : Map.of("type", "object", "properties", Map.of()));
            toolSpecs.add(Map.of("type", "function", "function", fnSpec));
        }

        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""));
        messages.add(Map.of("role", "user", "content", userPrompt != null ? userPrompt : ""));

        Map<String, Object> firstRequest = new LinkedHashMap<>();
        firstRequest.put("model", model);
        firstRequest.put("messages", messages);
        firstRequest.put("tools", toolSpecs);
        firstRequest.put("tool_choice", "auto");
        firstRequest.put("temperature", 0.2);

        HttpResponse<String> res1 = httpClient.send(groqRequest(firstRequest, 45),
                HttpResponse.BodyHandlers.ofString());
        if (res1.statusCode() != 200) {
            throw new RuntimeException("Groq Tool HTTP Error " + res1.statusCode() + ": " + res1.body());
        }

        JsonNode root1 = objectMapper.readTree(res1.body());
        JsonNode messageNode = root1.path("choices").path(0).path("message");
        JsonNode toolCalls = messageNode.path("tool_calls");

        if (!toolCalls.isArray() || toolCalls.isEmpty()) {
            String text = textOrNull(messageNode.path("content"));
            logRaw("Groq", model, "TOOLS", openAiUsage(root1),
                    root1.path("choices").path(0).path("finish_reason").asText("n/a"), text);
            return text;
        }

        // Thực thi các tool_calls LLM yêu cầu (tối đa 1 vòng để giữ độ trễ thấp)
        @SuppressWarnings("unchecked")
        Map<String, Object> assistantMsg = objectMapper.convertValue(messageNode, Map.class);
        messages.add(assistantMsg);

        for (JsonNode tc : toolCalls) {
            String callId = tc.path("id").asText("call_1");
            String fnName = tc.path("function").path("name").asText("");
            String rawArgs = tc.path("function").path("arguments").asText("{}");

            AiTool matchedTool = toolRegistry.get(fnName);
            String toolOutput = "{}";
            if (matchedTool != null) {
                JsonNode argsNode;
                try {
                    argsNode = objectMapper.readTree(rawArgs);
                } catch (Exception ignored) {
                    argsNode = objectMapper.createObjectNode();
                }
                log.info(">>> [AiService ToolCalling] LLM kích hoạt tool '{}' với tham số: {}", fnName, rawArgs);
                toolOutput = matchedTool.executeSafely(argsNode);
            }

            Map<String, Object> toolResponseMsg = new LinkedHashMap<>();
            toolResponseMsg.put("role", "tool");
            toolResponseMsg.put("tool_call_id", callId);
            toolResponseMsg.put("name", fnName);
            toolResponseMsg.put("content", toolOutput);
            messages.add(toolResponseMsg);
        }

        Map<String, Object> secondRequest = new LinkedHashMap<>();
        secondRequest.put("model", model);
        secondRequest.put("messages", messages);
        secondRequest.put("temperature", 0.2);

        HttpResponse<String> res2 = httpClient.send(groqRequest(secondRequest, 45),
                HttpResponse.BodyHandlers.ofString());
        if (res2.statusCode() != 200) {
            throw new RuntimeException("Groq Tool Follow-up HTTP Error " + res2.statusCode() + ": " + res2.body());
        }

        JsonNode root2 = objectMapper.readTree(res2.body());
        JsonNode choice2 = root2.path("choices").path(0);
        String text = textOrNull(choice2.path("message").path("content"));
        logRaw("Groq", model, "TOOLS", openAiUsage(root2), choice2.path("finish_reason").asText("n/a"), text);
        return text;
    }

    // ---------------------------------------------------------------------------------
    // Ollama
    // ---------------------------------------------------------------------------------

    private String callOllamaApi(String model, String systemPrompt, String userPrompt, boolean jsonOutput)
            throws Exception {
        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""),
                Map.of("role", "user", "content", userPrompt != null ? userPrompt : "")));
        requestBody.put("stream", false);
        if (jsonOutput) {
            requestBody.put("format", "json");
        }

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(ollamaBaseUrl.trim() + "/api/chat"))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(180))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(requestBody)))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("Ollama HTTP Error " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        String text = textOrNull(root.path("message").path("content"));
        String usage = String.format("prompt=%d, completion=%d",
                root.path("prompt_eval_count").asInt(0), root.path("eval_count").asInt(0));
        logRaw("Ollama", model, jsonOutput ? "JSON" : "TEXT", usage, root.path("done_reason").asText("n/a"), text);
        return text;
    }

    private String cleanJsonString(String raw) {
        if (raw == null || raw.isBlank())
            return "";
        String cleaned = raw.replaceAll("(?s)```json\\s*(.*?)\\s*```", "$1")
                .replaceAll("```", "")
                .trim();
        int firstBrace = cleaned.indexOf('{');
        int lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace != -1 && lastBrace != -1 && lastBrace > firstBrace) {
            return cleaned.substring(firstBrace, lastBrace + 1).trim();
        }
        int firstBracket = cleaned.indexOf('[');
        int lastBracket = cleaned.lastIndexOf(']');
        if (firstBracket != -1 && lastBracket != -1 && lastBracket > firstBracket) {
            return cleaned.substring(firstBracket, lastBracket + 1).trim();
        }
        return cleaned;
    }
}
