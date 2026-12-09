package com.devready.ai.service;

import java.util.List;

/**
 * Giao diện dịch vụ AI cốt lõi cho toàn bộ nền tảng devReady
 */
public interface AiService {

    /**
     * Sinh văn bản tự do từ Prompt
     */
    String generateContent(String systemPrompt, String userPrompt);

    /**
     * Sinh văn bản có hỗ trợ Tool Calling (Function Calling) để AI chủ động tra cứu dữ liệu nội bộ
     */
    default String generateWithTools(String systemPrompt, String userPrompt, List<AiTool> tools) {
        return generateContent(systemPrompt, userPrompt);
    }

    /**
     * Sinh văn bản theo khâu nghiệp vụ, để chọn model riêng cho từng khâu
     */
    default String generateContent(AiTask task, String systemPrompt, String userPrompt) {
        return generateContent(systemPrompt, userPrompt);
    }

    /**
     * Sinh văn bản có Tool Calling theo khâu nghiệp vụ
     */
    default String generateWithTools(AiTask task, String systemPrompt, String userPrompt, List<AiTool> tools) {
        return generateWithTools(systemPrompt, userPrompt, tools);
    }

    /**
     * Sinh phản hồi có cấu trúc theo Java DTO (Structured JSON Output)
     */
    <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass);

    /**
     * Sinh phản hồi có cấu trúc theo khâu nghiệp vụ, để chọn model riêng cho từng khâu
     */
    default <T> T generateStructured(AiTask task, String systemPrompt, String userPrompt, Class<T> targetClass) {
        return generateStructured(systemPrompt, userPrompt, targetClass);
    }

    /**
     * Kiểm tra xem mô hình AI LLM có đang hoạt động sẵn sàng hay không
     */
    boolean isAvailable();
}
