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
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Hiện thực hóa cổng kết nối AI Gateway đa nền tảng (Multi-Provider AI Gateway):
 * 1. Ưu tiên Google Gemini Cloud API (nếu được cấu hình GEMINI_API_KEY)
 * 2. Fallback sang Ollama Local LLM (qua Spring AI ChatModel)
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

    @Value("${gemini.api-key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-flash-lite-latest}")
    private String geminiModel;

    public AiServiceImpl(ObjectProvider<ChatModel> chatModelProvider) {
        this.chatModelProvider = chatModelProvider;
    }

    @Override
    public boolean isAvailable() {
        // AI khả dụng nếu có Gemini API Key hoặc có Ollama ChatModel
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return true;
        }
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        return chatModel != null;
    }

    @Override
    public String generateContent(String systemPrompt, String userPrompt) {
        // 1. Thử gọi Gemini Cloud API trước nếu có API Key
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String geminiResult = callGeminiApi(systemPrompt, userPrompt, false);
                if (geminiResult != null && !geminiResult.isBlank()) {
                    return geminiResult;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Gemini Warning] Không thể gọi Gemini API: {}. Chuyển sang Ollama.", e.getMessage());
            }
        }

        // 2. Fallback sang Ollama Local LLM
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel == null) {
            log.warn(">>> [AiService] Không có LLM nào sẵn sàng. Trả về rỗng.");
            return "";
        }

        try {
            ChatClient chatClient = ChatClient.create(chatModel);
            Prompt prompt = new Prompt(List.of(new SystemMessage(systemPrompt), new UserMessage(userPrompt)));
            return chatClient.prompt(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.error(">>> [AiService Ollama Error] Lỗi khi gọi Ollama ChatModel: {}", e.getMessage());
            return "";
        }
    }

    @Override
    public <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass) {
        // 1. Thử gọi Gemini Cloud API trước nếu có API Key
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                log.info(">>> [AiService] Đang gửi yêu cầu sinh Structured Output qua Google Gemini (Model: {})", geminiModel);
                String geminiRaw = callGeminiApi(systemPrompt, userPrompt, true);
                if (geminiRaw != null && !geminiRaw.isBlank()) {
                    String cleanJson = cleanJsonString(geminiRaw);
                    return objectMapper.readValue(cleanJson, targetClass);
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Gemini Warning] Lỗi sinh Structured Output từ Gemini: {}. Chuyển sang Ollama.", e.getMessage());
            }
        }

        // 2. Fallback sang Ollama Local LLM
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel == null) {
            log.warn(">>> [AiService] ChatModel chưa sẵn sàng để sinh cấu trúc {}", targetClass.getSimpleName());
            return null;
        }

        try {
            ChatClient chatClient = ChatClient.create(chatModel);
            log.info(">>> [AiService] Đang gửi yêu cầu sinh Structured Output qua Ollama cho lớp: {}", targetClass.getSimpleName());

            Prompt prompt = new Prompt(List.of(new SystemMessage(systemPrompt), new UserMessage(userPrompt)));
            String rawContent = chatClient.prompt(prompt)
                    .call()
                    .content();

            if (rawContent == null || rawContent.isBlank()) {
                return null;
            }

            String cleanJson = cleanJsonString(rawContent);
            return objectMapper.readValue(cleanJson, targetClass);
        } catch (Exception e) {
            log.warn(">>> [AiService Warning] Lỗi khi parse Structured Output từ Ollama: {}", e.getMessage());
            return null;
        }
    }

    private String callGeminiApi(String systemPrompt, String userPrompt, boolean jsonOutput) throws Exception {
        String primaryModel = (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim() : "gemini-flash-lite-latest";
        List<String> modelsToTry = new ArrayList<>();
        modelsToTry.add(primaryModel);
        if (!primaryModel.equals("gemini-flash-lite-latest")) {
            modelsToTry.add("gemini-flash-lite-latest");
        }
        if (!primaryModel.equals("gemini-flash-latest")) {
            modelsToTry.add("gemini-flash-latest");
        }

        Exception lastException = null;
        for (String currentModel : modelsToTry) {
            try {
                String result = executeGeminiRequest(currentModel, systemPrompt, userPrompt, jsonOutput);
                if (result != null && !result.isBlank()) {
                    return result;
                }
            } catch (Exception e) {
                log.warn(">>> [AiService Gemini Warning] Gọi mô hình {} thất bại: {}. Đang thử mô hình dự phòng...", currentModel, e.getMessage());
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
                            "temperature", 0.5,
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

    private String cleanJsonString(String raw) {
        if (raw == null) return "";
        return raw.replaceAll("(?s)```json\\s*(.*?)\\s*```", "$1")
                .replaceAll("```", "")
                .trim();
    }
}

