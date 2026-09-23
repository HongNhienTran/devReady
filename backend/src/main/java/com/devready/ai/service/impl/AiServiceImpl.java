package com.devready.ai.service.impl;

import com.devready.ai.service.AiService;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * Hiện thực hóa cổng kết nối AI Gateway đa nền tảng (Multi-Provider AI Gateway):
 * 1. Hỗ trợ chuyển đổi linh hoạt qua cấu hình `ai.provider` ('gemini' hoặc 'ollama')
 * 2. Ưu tiên các model Google Gemini Cloud ổn định (gemini-3.5-flash-lite, gemini-3.5-flash)
 * 3. Tự động Fallback thông minh sang Ollama Local LLM (qua REST API / Spring AI) khi Gemini gặp sự cố 503/429
 */
@Slf4j
@Service
public class AiServiceImpl implements AiService {

    private final ObjectProvider<ChatModel> chatModelProvider;
    private final ObjectMapper objectMapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${ai.provider:gemini}")
    private String aiProvider;

    @Value("${gemini.api-key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    @Value("${spring.ai.ollama.base-url:http://localhost:11434}")
    private String ollamaBaseUrl;

    @Value("${spring.ai.ollama.chat.options.model:llama3:8b}")
    private String ollamaModel;

    public AiServiceImpl(ObjectProvider<ChatModel> chatModelProvider) {
        this.chatModelProvider = chatModelProvider;
    }

    @Override
    public boolean isAvailable() {
        if ("ollama".equalsIgnoreCase(aiProvider)) {
            return isOllamaReachable();
        }
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return true;
        }
        return isOllamaReachable();
    }

    private boolean isOllamaReachable() {
        try {
            String baseUrl = (ollamaBaseUrl != null && !ollamaBaseUrl.isBlank()) ? ollamaBaseUrl.trim() : "http://localhost:11434";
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

    @Override
    public String generateContent(String systemPrompt, String userPrompt) {
        // A. Nếu cấu hình chỉ định ưu tiên Ollama
        if ("ollama".equalsIgnoreCase(aiProvider)) {
            try {
                log.info(">>> [AiService] Đang gửi yêu cầu generateContent qua Ollama (Model: {})", ollamaModel);
                String result = callOllamaApi(systemPrompt, userPrompt, false);
                if (result != null && !result.isBlank()) {
                    return result;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Ollama Warning] Gọi Ollama thất bại: {}. Đang thử Gemini Cloud...", e.getMessage());
            }
        }

        // B. Ưu tiên Google Gemini Cloud API
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String geminiResult = callGeminiApi(systemPrompt, userPrompt, false);
                if (geminiResult != null && !geminiResult.isBlank()) {
                    return geminiResult;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Gemini Warning] Không thể gọi Gemini API: {}. Tự động chuyển sang Ollama Local...", e.getMessage());
            }
        }

        // C. Tự động Fallback sang Ollama Local LLM qua HTTP REST API
        try {
            log.info(">>> [AiService Fallback] Đang kích hoạt Ollama Local HTTP API (Model: {})", ollamaModel);
            String ollamaResult = callOllamaApi(systemPrompt, userPrompt, false);
            if (ollamaResult != null && !ollamaResult.isBlank()) {
                return ollamaResult;
            }
        } catch (Exception e) {
            log.warn(">>> [AiService Ollama HTTP Warning] Gọi Ollama HTTP API gặp lỗi: {}. Thử ChatModel bean...", e.getMessage());
        }

        // D. Fallback thứ cấp sang Spring AI ChatModel
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel != null) {
            try {
                ChatClient chatClient = ChatClient.create(chatModel);
                Prompt prompt = new Prompt(List.of(new SystemMessage(systemPrompt), new UserMessage(userPrompt)));
                return chatClient.prompt(prompt).call().content();
            } catch (Exception e) {
                log.error(">>> [AiService Spring AI Error] Lỗi ChatModel: {}", e.getMessage());
            }
        }

        log.error(">>> [AiService] Toàn bộ các dịch vụ LLM đều không khả dụng.");
        return "";
    }

    @Override
    public <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass) {
        // A. Nếu cấu hình chỉ định ưu tiên Ollama
        if ("ollama".equalsIgnoreCase(aiProvider)) {
            try {
                log.info(">>> [AiService] Đang gửi yêu cầu sinh Structured Output qua Ollama (Model: {}) cho lớp: {}",
                        ollamaModel, targetClass.getSimpleName());
                String raw = callOllamaApi(systemPrompt, userPrompt, true);
                if (raw != null && !raw.isBlank()) {
                    return objectMapper.readValue(cleanJsonString(raw), targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Ollama Warning] Gọi Ollama thất bại: {}. Đang thử Gemini Cloud...", e.getMessage());
            }
        }

        // B. Ưu tiên Google Gemini Cloud API
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                log.info(">>> [AiService] Đang gửi yêu cầu sinh Structured Output qua Google Gemini (Model: {}) cho lớp: {}",
                        geminiModel, targetClass.getSimpleName());
                String geminiRaw = callGeminiApi(systemPrompt, userPrompt, true);
                if (geminiRaw != null && !geminiRaw.isBlank()) {
                    String cleanJson = cleanJsonString(geminiRaw);
                    return objectMapper.readValue(cleanJson, targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Gemini Warning] Lỗi sinh Structured Output từ Gemini: {}. Tự động chuyển sang Ollama...", e.getMessage());
            }
        }

        // C. Tự động Fallback sang Ollama Local qua HTTP API
        try {
            log.info(">>> [AiService Fallback] Đang gửi yêu cầu sinh Structured Output qua Ollama HTTP API (Model: {}) cho lớp: {}",
                    ollamaModel, targetClass.getSimpleName());
            String rawContent = callOllamaApi(systemPrompt, userPrompt, true);
            if (rawContent != null && !rawContent.isBlank()) {
                String cleanJson = cleanJsonString(rawContent);
                return objectMapper.readValue(cleanJson, targetClass);
            }
        } catch (Exception e) {
            log.warn(">>> [AiService Warning] Lỗi khi gọi Ollama HTTP API: {}", e.getMessage());
        }

        // D. Fallback thứ cấp sang Spring AI ChatModel
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel != null) {
            try {
                ChatClient chatClient = ChatClient.create(chatModel);
                Prompt prompt = new Prompt(List.of(new SystemMessage(systemPrompt), new UserMessage(userPrompt)));
                String rawContent = chatClient.prompt(prompt).call().content();
                if (rawContent != null && !rawContent.isBlank()) {
                    return objectMapper.readValue(cleanJsonString(rawContent), targetClass);
                }
            } catch (Exception e) {
                log.error(">>> [AiService Warning] Lỗi khi parse Structured Output từ ChatModel: {}", e.getMessage());
            }
        }

        log.error(">>> [AiService] Không thể sinh Structured Output cho lớp {} từ bất kỳ nhà cung cấp LLM nào.", targetClass.getSimpleName());
        return null;
    }

    private String callGeminiApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String primaryModel = (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim() : "gemini-3.5-flash-lite";

        // Danh sách các mô hình ổn định, hạn ngạch cao để tự động thử khi gặp 503 / 429
        List<String> modelsToTry = new ArrayList<>();
        modelsToTry.add(primaryModel);
        if (!modelsToTry.contains("gemini-3.5-flash-lite")) {
            modelsToTry.add("gemini-3.5-flash-lite");
        }
        if (!modelsToTry.contains("gemini-3.5-flash")) {
            modelsToTry.add("gemini-3.5-flash");
        }
        if (!modelsToTry.contains("gemini-3.1-flash-lite")) {
            modelsToTry.add("gemini-3.1-flash-lite");
        }

        Exception lastException = null;
        for (String currentModel : modelsToTry) {
            try {
                String result = executeGeminiRequest(currentModel, systemPrompt, userPrompt, jsonOutput);
                if (result != null && !result.isBlank()) {
                    return result;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Gemini Warning] Gọi mô hình {} thất bại: {}. Đang thử mô hình dự phòng tiếp theo...",
                        currentModel, e.getMessage());
                lastException = e;
            }
        }
        if (lastException != null) {
            throw lastException;
        }
        return null;
    }

    private String executeGeminiRequest(String modelName, String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                modelName, geminiApiKey.trim()
        );

        String combinedPrompt = systemPrompt + "\n\n[USER INPUT]:\n" + userPrompt;

        Map<String, Object> requestBody;
        if (jsonOutput) {
            requestBody = Map.of(
                    "contents", List.of(
                            Map.of("role", "user", "parts", List.of(Map.of("text", combinedPrompt)))
                    ),
                    "generationConfig", Map.of(
                            "temperature", 0.4,
                            "maxOutputTokens", 8192,
                            "responseMimeType", "application/json"
                    )
            );
        } else {
            requestBody = Map.of(
                    "contents", List.of(
                            Map.of("role", "user", "parts", List.of(Map.of("text", combinedPrompt)))
                    ),
                    "generationConfig", Map.of(
                            "temperature", 0.7,
                            "maxOutputTokens", 8192
                    )
            );
        }

        String jsonPayload = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(25))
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

    private String callOllamaApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String baseUrl = (ollamaBaseUrl != null && !ollamaBaseUrl.isBlank()) ? ollamaBaseUrl.trim() : "http://localhost:11434";
        String model = (ollamaModel != null && !ollamaModel.isBlank()) ? ollamaModel.trim() : "llama3:8b";
        String url = baseUrl + "/api/chat";

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", userPrompt)
        ));
        requestBody.put("stream", false);
        if (jsonOutput) {
            requestBody.put("format", "json");
        }

        String jsonPayload = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(60))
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
        if (raw == null) return "";
        return raw.replaceAll("(?s)```json\\s*(.*?)\\s*```", "$1")
                .replaceAll("```", "")
                .trim();
    }
}

