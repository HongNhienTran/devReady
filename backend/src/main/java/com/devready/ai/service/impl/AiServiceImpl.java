package com.devready.ai.service.impl;

import com.devready.ai.service.AiService;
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
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * AI Service implementation:
 * - Ưu tiên 1: Groq Cloud API (openai/gpt-oss-120b, Llama 3.3 70B, siêu tốc độ).
 * - Dự phòng 2: Google Gemini Cloud API (nếu được cấu hình).
 * - Dự phòng 3: Ollama Local (100% offline).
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
        // 1. Ưu tiên Groq Cloud API (Siêu tốc độ, độ ổn định cao)
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            try {
                String groqResult = callGroqApi(systemPrompt, userPrompt, false);
                if (groqResult != null && !groqResult.isBlank()) {
                    return groqResult;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService] Groq Cloud gặp lỗi: {}. Fallback sang Gemini / Ollama...", e.getMessage());
            }
        }

        // 2. Dự phòng Google Gemini Cloud API (nếu có API key)
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String geminiResult = callGeminiApi(systemPrompt, userPrompt, false);
                if (geminiResult != null && !geminiResult.isBlank()) {
                    return geminiResult;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService] Gemini gặp lỗi: {}. Fallback sang Ollama Local...", e.getMessage());
            }
        }

        // 3. Fallback sang Ollama Local (Offline)
        try {
            log.info(">>> [AiService Fallback] Gửi yêu cầu tới Ollama Local (Model: {})", ollamaModel);
            String ollamaResult = callOllamaApi(systemPrompt, userPrompt, false);
            if (ollamaResult != null && !ollamaResult.isBlank()) {
                return ollamaResult;
            }
        } catch (Exception e) {
            log.error(">>> [AiService Fallback Error] Ollama Local thất bại: {}", e.getMessage());
        }

        log.error(">>> [AiService] Cả Groq, Gemini và Ollama đều không thể phản hồi.");
        return "";
    }

    @Override
    public <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass) {
        // 1. Ưu tiên Groq Cloud API (Structured Output)
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            try {
                log.info(">>> [AiService] Gửi yêu cầu Structured Output tới Groq Cloud cho: {}", targetClass.getSimpleName());
                String raw = callGroqApi(systemPrompt, userPrompt, true);
                if (raw != null && !raw.isBlank()) {
                    return objectMapper.readValue(cleanJsonString(raw), targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService] Groq Cloud Structured Output gặp lỗi: {}. Fallback sang Gemini / Ollama...", e.getMessage());
            }
        }

        // 2. Dự phòng Google Gemini Cloud API
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String raw = callGeminiApi(systemPrompt, userPrompt, true);
                if (raw != null && !raw.isBlank()) {
                    return objectMapper.readValue(cleanJsonString(raw), targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService] Gemini Structured Output gặp lỗi: {}. Fallback sang Ollama Local...", e.getMessage());
            }
        }

        // 3. Fallback sang Ollama Local
        try {
            log.info(">>> [AiService Fallback] Gửi yêu cầu Structured Output tới Ollama Local cho: {}", targetClass.getSimpleName());
            String raw = callOllamaApi(systemPrompt, userPrompt, true);
            if (raw != null && !raw.isBlank()) {
                return objectMapper.readValue(cleanJsonString(raw), targetClass);
            }
        } catch (Exception e) {
            log.error(">>> [AiService Fallback Error] Ollama Structured Output thất bại: {}", e.getMessage());
        }

        log.error(">>> [AiService] Không thể sinh Structured Output cho lớp {} từ Groq, Gemini lẫn Ollama.", targetClass.getSimpleName());
        return null;
    }

    private String callGeminiApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String model = (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim().toLowerCase() : "gemini-flash-latest";
        try {
            return doCallGemini(model, systemPrompt, userPrompt, jsonOutput);
        } catch (Exception e) {
            if (!"gemini-flash-latest".equalsIgnoreCase(model)) {
                log.warn(">>> [AiService] Gemini model '{}' gặp lỗi: {}. Tự động thử lại với 'gemini-flash-latest'...", model, e.getMessage());
                return doCallGemini("gemini-flash-latest", systemPrompt, userPrompt, jsonOutput);
            }
            throw e;
        }
    }

    private String doCallGemini(String model, String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, geminiApiKey.trim()
        );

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
                        Map.of("role", "user", "parts", List.of(Map.of("text", combinedPrompt)))
                ),
                "generationConfig", generationConfig
        );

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
                log.warn(">>> [AiService] Groq model '{}' gặp lỗi: {}. Tự động thử lại với 'openai/gpt-oss-120b'...", model, e.getMessage());
                return doCallGroq("openai/gpt-oss-120b", systemPrompt, userPrompt, jsonOutput);
            }
            throw e;
        }
    }

    private String doCallGroq(String model, String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String url = "https://api.groq.com/openai/v1/chat/completions";

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""),
                Map.of("role", "user", "content", userPrompt != null ? userPrompt : "")
        ));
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
            throw new RuntimeException("Groq HTTP Error " + response.statusCode() + ": " + response.body());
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
        String baseUrl = (ollamaBaseUrl != null && !ollamaBaseUrl.isBlank()) ? ollamaBaseUrl.trim() : "http://localhost:11434";
        String model = (ollamaModel != null && !ollamaModel.isBlank()) ? ollamaModel.trim() : "llama3:8b";
        String url = baseUrl + "/api/chat";

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt != null ? systemPrompt : ""),
                Map.of("role", "user", "content", userPrompt != null ? userPrompt : "")
        ));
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
        if (raw == null || raw.isBlank()) return "";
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
