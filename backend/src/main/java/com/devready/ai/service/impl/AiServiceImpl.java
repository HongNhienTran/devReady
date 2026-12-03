package com.devready.ai.service.impl;

import com.devready.ai.service.AiService;
import com.devready.ai.service.AiTool;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
 * AI Service implementation:
 * - Ưu tiên 1: Groq Cloud API (openai/gpt-oss-120b, Llama 3.3 70B, siêu tốc
 * độ).
 * - Dự phòng 2: Google Gemini Cloud API (nếu được cấu hình).
 * - Dự phòng 3: Ollama Local (100% offline).
 * Hỗ trợ đầy đủ Structured JSON Output và Tool Calling (Function Calling).
 */
@Slf4j
@Service
public class AiServiceImpl implements AiService {

    private final ObjectMapper objectMapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
            .configure(DeserializationFeature.ACCEPT_SINGLE_VALUE_AS_ARRAY, true)
            .configure(DeserializationFeature.ACCEPT_EMPTY_STRING_AS_NULL_OBJECT, true);

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${gemini.api-key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-flash-latest}")
    private String geminiModel;

    @Value("${groq.api-key:}")
    private String groqApiKey;

    @Value("${groq.model:openai/gpt-oss-120b}")
    private String groqModel;

    @Value("${spring.ai.ollama.base-url:http://localhost:11434}")
    private String ollamaBaseUrl;

    @Value("${spring.ai.ollama.chat.options.model:llama3.2:3b}")
    private String ollamaModel;

    @Override
    public boolean isAvailable() {
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            return true;
        }
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return true;
        }
        return isOllamaReachable();
    }

    private boolean isOllamaReachable() {
        try {
            String baseUrl = (ollamaBaseUrl != null && !ollamaBaseUrl.isBlank()) ? ollamaBaseUrl.trim()
                    : "http://localhost:11434";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/tags"))
                    .timeout(Duration.ofSeconds(3))
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return res.statusCode() == 200;
        } catch (Exception e) {
            return false;
        }
    }

    private String resolveGroqModel() {
        return (groqModel != null && !groqModel.isBlank()) ? groqModel.trim() : "openai/gpt-oss-120b";
    }

    private String resolveGeminiModel() {
        return (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim().toLowerCase() : "gemini-flash-latest";
    }

    private String resolveOllamaModel() {
        return (ollamaModel != null && !ollamaModel.isBlank()) ? ollamaModel.trim() : "llama3:8b";
    }

    @Override
    public String generateContent(String systemPrompt, String userPrompt) {
        String resolvedGroq = resolveGroqModel();
        String resolvedGemini = resolveGeminiModel();
        String resolvedOllama = resolveOllamaModel();

        // 1. Ưu tiên Groq Cloud API (Siêu tốc độ, độ ổn định cao)
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService] Gọi provider=Groq | model={} | mode=TEXT", resolvedGroq);
                String groqResult = callGroqApi(systemPrompt, userPrompt, false);
                if (groqResult != null && !groqResult.isBlank()) {
                    log.info(">>> [AiService] Thành công provider=Groq | model={} | {}ms", resolvedGroq, System.currentTimeMillis() - startMs);
                    return groqResult;
                }
                log.warn(">>> [AiService] provider=Groq (model={}) trả về rỗng -> Fallback sang Gemini (model={}) / Ollama (model={})",
                        resolvedGroq, resolvedGemini, resolvedOllama);
            } catch (Exception e) {
                log.warn(">>> [AiService] provider=Groq (model={}) gặp lỗi: {} -> Fallback sang Gemini (model={}) / Ollama (model={})",
                        resolvedGroq, e.getMessage(), resolvedGemini, resolvedOllama);
            }
        } else {
            log.info(">>> [AiService] Bỏ qua Groq (chưa cấu hình groq.api-key) -> Chuyển sang Gemini (model={}) / Ollama (model={})",
                    resolvedGemini, resolvedOllama);
        }

        // 2. Dự phòng Google Gemini Cloud API (nếu có API key)
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService] Gọi provider=Gemini | model={} | mode=TEXT", resolvedGemini);
                String geminiResult = callGeminiApi(systemPrompt, userPrompt, false);
                if (geminiResult != null && !geminiResult.isBlank()) {
                    log.info(">>> [AiService] Thành công provider=Gemini | model={} | {}ms", resolvedGemini, System.currentTimeMillis() - startMs);
                    return geminiResult;
                }
                log.warn(">>> [AiService] provider=Gemini (model={}) trả về rỗng -> Fallback sang Ollama Local (model={})",
                        resolvedGemini, resolvedOllama);
            } catch (Exception e) {
                log.warn(">>> [AiService] provider=Gemini (model={}) gặp lỗi: {} -> Fallback sang Ollama Local (model={})",
                        resolvedGemini, e.getMessage(), resolvedOllama);
            }
        } else {
            log.info(">>> [AiService] Bỏ qua Gemini (chưa cấu hình gemini.api-key) -> Fallback sang Ollama Local (model={})",
                    resolvedOllama);
        }

        // 3. Fallback sang Ollama Local (Offline)
        long startMs = System.currentTimeMillis();
        try {
            log.info(">>> [AiService Fallback] Gọi provider=Ollama | model={} | mode=TEXT", resolvedOllama);
            String ollamaResult = callOllamaApi(systemPrompt, userPrompt, false);
            if (ollamaResult != null && !ollamaResult.isBlank()) {
                log.info(">>> [AiService Fallback] Thành công provider=Ollama | model={} | {}ms", resolvedOllama, System.currentTimeMillis() - startMs);
                return ollamaResult;
            }
        } catch (Exception e) {
            log.error(">>> [AiService Fallback Error] provider=Ollama (model={}) thất bại: {}", resolvedOllama, e.getMessage());
        }

        log.error(">>> [AiService] Cả Groq ({}), Gemini ({}) và Ollama ({}) đều không thể phản hồi.",
                resolvedGroq, resolvedGemini, resolvedOllama);
        return "";
    }

    @Override
    public String generateWithTools(String systemPrompt, String userPrompt, List<AiTool> tools) {
        if (tools == null || tools.isEmpty()) {
            return generateContent(systemPrompt, userPrompt);
        }

        Map<String, AiTool> toolRegistry = new LinkedHashMap<>();
        for (AiTool t : tools) {
            if (t != null && t.name() != null && !t.name().isBlank()) {
                toolRegistry.put(t.name(), t);
            }
        }
        if (toolRegistry.isEmpty()) {
            return generateContent(systemPrompt, userPrompt);
        }

        String resolvedGroq = resolveGroqModel();
        String resolvedGemini = resolveGeminiModel();

        // 1. Ưu tiên Groq Cloud với OpenAI-compatible Tool Calling
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService ToolCalling] Gọi provider=Groq | model={} | tools={}", resolvedGroq, toolRegistry.keySet());
                String groqResult = callGroqWithTools(systemPrompt, userPrompt, toolRegistry);
                if (groqResult != null && !groqResult.isBlank()) {
                    log.info(">>> [AiService ToolCalling] Thành công provider=Groq | model={} | {}ms", resolvedGroq, System.currentTimeMillis() - startMs);
                    return groqResult;
                }
                log.warn(">>> [AiService ToolCalling] provider=Groq (model={}) trả về rỗng -> Fallback sang Gemini (model={})",
                        resolvedGroq, resolvedGemini);
            } catch (Exception e) {
                log.warn(">>> [AiService ToolCalling] provider=Groq (model={}) gặp lỗi: {} -> Fallback sang Gemini (model={})",
                        resolvedGroq, e.getMessage(), resolvedGemini);
            }
        } else {
            log.info(">>> [AiService ToolCalling] Bỏ qua Groq (chưa cấu hình groq.api-key) -> Chuyển sang Gemini (model={})",
                    resolvedGemini);
        }

        // 2. Dự phòng Gemini Function Calling
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService ToolCalling] Gọi provider=Gemini | model={} | tools={}", resolvedGemini, toolRegistry.keySet());
                String geminiResult = callGeminiWithTools(systemPrompt, userPrompt, toolRegistry);
                if (geminiResult != null && !geminiResult.isBlank()) {
                    log.info(">>> [AiService ToolCalling] Thành công provider=Gemini | model={} | {}ms", resolvedGemini, System.currentTimeMillis() - startMs);
                    return geminiResult;
                }
                log.warn(">>> [AiService ToolCalling] provider=Gemini (model={}) trả về rỗng -> Fallback sang generateContent (không tool)",
                        resolvedGemini);
            } catch (Exception e) {
                log.warn(
                        ">>> [AiService ToolCalling] provider=Gemini (model={}) gặp lỗi: {} -> Fallback sang generateContent (không tool)",
                        resolvedGemini, e.getMessage());
            }
        } else {
            log.info(">>> [AiService ToolCalling] Bỏ qua Gemini (chưa cấu hình gemini.api-key) -> Fallback sang generateContent (Ollama model={})",
                    resolveOllamaModel());
        }

        return generateContent(systemPrompt, userPrompt);
    }

    @Override
    public <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass) {
        String resolvedGroq = resolveGroqModel();
        String resolvedGemini = resolveGeminiModel();
        String resolvedOllama = resolveOllamaModel();

        // 1. Ưu tiên Groq Cloud API (Structured Output)
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService] Gọi provider=Groq | model={} | mode=JSON | target={}",
                        resolvedGroq, targetClass.getSimpleName());
                String raw = callGroqApi(systemPrompt, userPrompt, true);
                if (raw != null && !raw.isBlank()) {
                    log.info(">>> [AiService] Thành công provider=Groq | model={} | target={} | {}ms",
                            resolvedGroq, targetClass.getSimpleName(), System.currentTimeMillis() - startMs);
                    return objectMapper.readValue(cleanJsonString(raw), targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService] provider=Groq (model={}) Structured Output gặp lỗi: {} -> Fallback sang Gemini (model={}) / Ollama (model={})",
                        resolvedGroq, e.getMessage(), resolvedGemini, resolvedOllama);
            }
        }

        // 2. Dự phòng Google Gemini Cloud API
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            long startMs = System.currentTimeMillis();
            try {
                log.info(">>> [AiService] Gọi provider=Gemini | model={} | mode=JSON | target={}",
                        resolvedGemini, targetClass.getSimpleName());
                String raw = callGeminiApi(systemPrompt, userPrompt, true);
                if (raw != null && !raw.isBlank()) {
                    log.info(">>> [AiService] Thành công provider=Gemini | model={} | target={} | {}ms",
                            resolvedGemini, targetClass.getSimpleName(), System.currentTimeMillis() - startMs);
                    return objectMapper.readValue(cleanJsonString(raw), targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService] provider=Gemini (model={}) Structured Output gặp lỗi: {} -> Fallback sang Ollama Local (model={})",
                        resolvedGemini, e.getMessage(), resolvedOllama);
            }
        }

        // 3. Fallback sang Ollama Local
        long startMs = System.currentTimeMillis();
        try {
            log.info(">>> [AiService Fallback] Gọi provider=Ollama | model={} | mode=JSON | target={}",
                    resolvedOllama, targetClass.getSimpleName());
            String raw = callOllamaApi(systemPrompt, userPrompt, true);
            if (raw != null && !raw.isBlank()) {
                log.info(">>> [AiService Fallback] Thành công provider=Ollama | model={} | target={} | {}ms",
                        resolvedOllama, targetClass.getSimpleName(), System.currentTimeMillis() - startMs);
                return objectMapper.readValue(cleanJsonString(raw), targetClass);
            }
        } catch (Exception e) {
            log.error(">>> [AiService Fallback Error] provider=Ollama (model={}) Structured Output thất bại: {}",
                    resolvedOllama, e.getMessage());
        }

        log.error(">>> [AiService] Không thể sinh Structured Output cho lớp {} từ Groq ({}), Gemini ({}) lẫn Ollama ({}).",
                targetClass.getSimpleName(), resolvedGroq, resolvedGemini, resolvedOllama);
        return null;
    }

    private String callGroqWithTools(String systemPrompt, String userPrompt, Map<String, AiTool> toolRegistry)
            throws Exception {
        String model = (groqModel != null && !groqModel.isBlank()) ? groqModel.trim() : "openai/gpt-oss-120b";
        String url = "https://api.groq.com/openai/v1/chat/completions";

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

        HttpRequest req1 = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey.trim())
                .timeout(Duration.ofSeconds(45))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(firstRequest)))
                .build();

        HttpResponse<String> res1 = httpClient.send(req1, HttpResponse.BodyHandlers.ofString());
        if (res1.statusCode() != 200) {
            throw new RuntimeException("Groq Tool HTTP Error " + res1.statusCode() + ": " + res1.body());
        }

        JsonNode root1 = objectMapper.readTree(res1.body());
        JsonNode messageNode = root1.path("choices").path(0).path("message");
        JsonNode toolCalls = messageNode.path("tool_calls");

        if (!toolCalls.isArray() || toolCalls.isEmpty()) {
            JsonNode contentNode = messageNode.path("content");
            return !contentNode.isMissingNode() && !contentNode.isNull() ? contentNode.asText() : null;
        }

        // Thực thi các tool_calls được LLM yêu cầu (tối đa 1 vòng để đảm bảo độ trễ
        // thấp)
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

        HttpRequest req2 = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey.trim())
                .timeout(Duration.ofSeconds(45))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(secondRequest)))
                .build();

        HttpResponse<String> res2 = httpClient.send(req2, HttpResponse.BodyHandlers.ofString());
        if (res2.statusCode() != 200) {
            throw new RuntimeException("Groq Tool Follow-up HTTP Error " + res2.statusCode() + ": " + res2.body());
        }

        JsonNode root2 = objectMapper.readTree(res2.body());
        JsonNode finalContent = root2.path("choices").path(0).path("message").path("content");
        return !finalContent.isMissingNode() && !finalContent.isNull() ? finalContent.asText() : null;
    }

    private String callGeminiWithTools(String systemPrompt, String userPrompt, Map<String, AiTool> toolRegistry)
            throws Exception {
        String model = (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim().toLowerCase()
                : "gemini-flash-latest";
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, geminiApiKey.trim());

        String combinedPrompt = (systemPrompt != null && !systemPrompt.isBlank())
                ? systemPrompt + "\n\n[USER INPUT]:\n" + userPrompt
                : userPrompt;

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
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", combinedPrompt))));

        Map<String, Object> reqBody1 = new LinkedHashMap<>();
        reqBody1.put("contents", contents);
        reqBody1.put("tools", List.of(Map.of("functionDeclarations", fnDeclarations)));
        reqBody1.put("generationConfig", Map.of("temperature", 0.2, "maxOutputTokens", 8192));

        HttpRequest req1 = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(45))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(reqBody1)))
                .build();

        HttpResponse<String> res1 = httpClient.send(req1, HttpResponse.BodyHandlers.ofString());
        if (res1.statusCode() != 200) {
            throw new RuntimeException("Gemini Tool HTTP Error " + res1.statusCode() + ": " + res1.body());
        }

        JsonNode root1 = objectMapper.readTree(res1.body());
        JsonNode parts = root1.path("candidates").path(0).path("content").path("parts");
        if (!parts.isArray() || parts.isEmpty()) {
            return null;
        }

        JsonNode firstPart = parts.get(0);
        JsonNode fnCall = firstPart.path("functionCall");
        if (fnCall.isMissingNode() || fnCall.isNull()) {
            JsonNode textNode = firstPart.path("text");
            return !textNode.isMissingNode() ? textNode.asText() : null;
        }

        String fnName = fnCall.path("name").asText("");
        JsonNode argsNode = fnCall.path("args");
        AiTool matchedTool = toolRegistry.get(fnName);
        String toolOutput = matchedTool != null ? matchedTool.executeSafely(argsNode) : "{}";
        log.info(">>> [AiService ToolCalling] Gemini kích hoạt functionCall '{}'", fnName);

        @SuppressWarnings("unchecked")
        Map<String, Object> modelContent = objectMapper.convertValue(root1.path("candidates").path(0).path("content"),
                Map.class);
        contents.add(modelContent);
        contents.add(Map.of(
                "role", "function",
                "parts", List.of(Map.of(
                        "functionResponse", Map.of(
                                "name", fnName,
                                "response", Map.of("result", toolOutput))))));

        Map<String, Object> reqBody2 = new LinkedHashMap<>();
        reqBody2.put("contents", contents);
        reqBody2.put("generationConfig", Map.of("temperature", 0.2, "maxOutputTokens", 8192));

        HttpRequest req2 = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(45))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(reqBody2)))
                .build();

        HttpResponse<String> res2 = httpClient.send(req2, HttpResponse.BodyHandlers.ofString());
        if (res2.statusCode() != 200) {
            throw new RuntimeException("Gemini Tool Follow-up HTTP Error " + res2.statusCode() + ": " + res2.body());
        }

        JsonNode root2 = objectMapper.readTree(res2.body());
        JsonNode textNode2 = root2.path("candidates").path(0).path("content").path("parts").path(0).path("text");
        return !textNode2.isMissingNode() ? textNode2.asText() : null;
    }

    private String callGeminiApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String model = (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim().toLowerCase()
                : "gemini-flash-latest";
        try {
            return doCallGemini(model, systemPrompt, userPrompt, jsonOutput);
        } catch (Exception e) {
            if (!"gemini-flash-latest".equalsIgnoreCase(model)) {
                log.warn(">>> [AiService] Gemini model '{}' gặp lỗi: {}. Tự động thử lại với 'gemini-flash-latest'...",
                        model, e.getMessage());
                return doCallGemini("gemini-flash-latest", systemPrompt, userPrompt, jsonOutput);
            }
            throw e;
        }
    }

    private String doCallGemini(String model, String systemPrompt, String userPrompt, boolean jsonOutput)
            throws Exception {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, geminiApiKey.trim());

        String combinedPrompt = (systemPrompt != null && !systemPrompt.isBlank())
                ? systemPrompt + "\n\n[USER INPUT]:\n" + userPrompt
                : userPrompt;

        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("temperature", jsonOutput ? 0.2 : 0.7);
        generationConfig.put("maxOutputTokens", 8192);
        if (jsonOutput) {
            generationConfig.put("responseMimeType", "application/json");
        }

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("role", "user", "parts", List.of(Map.of("text", combinedPrompt)))),
                "generationConfig", generationConfig);

        String jsonPayload = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(60))
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("Gemini HTTP Error " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode candidates = root.path("candidates");
        if (candidates.isArray() && !candidates.isEmpty()) {
            JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
            if (!textNode.isMissingNode()) {
                return textNode.asText();
            }
        }

        return null;
    }

    private String callGroqApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String model = (groqModel != null && !groqModel.isBlank()) ? groqModel.trim() : "openai/gpt-oss-120b";
        try {
            return doCallGroq(model, systemPrompt, userPrompt, jsonOutput);
        } catch (Exception e) {
            if (!"openai/gpt-oss-120b".equalsIgnoreCase(model)) {
                log.warn(">>> [AiService] Groq model '{}' gặp lỗi: {}. Tự động thử lại với 'openai/gpt-oss-120b'...",
                        model, e.getMessage());
                return doCallGroq("openai/gpt-oss-120b", systemPrompt, userPrompt, jsonOutput);
            }
            throw e;
        }
    }

    private String doCallGroq(String model, String systemPrompt, String userPrompt, boolean jsonOutput)
            throws Exception {
        String url = "https://api.groq.com/openai/v1/chat/completions";

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""),
                Map.of("role", "user", "content", userPrompt != null ? userPrompt : "")));
        requestBody.put("temperature", jsonOutput ? 0.2 : 0.7);
        if (jsonOutput) {
            requestBody.put("response_format", Map.of("type", "json_object"));
        }

        String jsonPayload = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey.trim())
                .timeout(Duration.ofSeconds(60))
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            log.debug(">>> [AiService] Groq error body: {}", response.body());
            String reason = response.statusCode() == 429 ? "vượt giới hạn token/request" : "xem log DEBUG";
            throw new RuntimeException("Groq HTTP " + response.statusCode() + " (" + reason + ")");
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode choices = root.path("choices");
        if (choices.isArray() && !choices.isEmpty()) {
            JsonNode contentNode = choices.get(0).path("message").path("content");
            if (!contentNode.isMissingNode()) {
                return contentNode.asText();
            }
        }

        return null;
    }

    private String callOllamaApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String baseUrl = (ollamaBaseUrl != null && !ollamaBaseUrl.isBlank()) ? ollamaBaseUrl.trim()
                : "http://localhost:11434";
        String model = (ollamaModel != null && !ollamaModel.isBlank()) ? ollamaModel.trim() : "llama3:8b";
        String url = baseUrl + "/api/chat";

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""),
                Map.of("role", "user", "content", userPrompt != null ? userPrompt : "")));
        requestBody.put("stream", false);
        if (jsonOutput) {
            requestBody.put("format", "json");
        }

        String jsonPayload = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(180))
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("Ollama HTTP Error " + response.statusCode() + ": " + response.body());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode contentNode = root.path("message").path("content");
        if (!contentNode.isMissingNode()) {
            return contentNode.asText();
        }

        return null;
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
