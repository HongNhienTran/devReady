package com.devready.ai.service;

/**
 * Giao diện dịch vụ AI cốt lõi cho toàn bộ nền tảng devReady
 */
public interface AiService {

    /**
     * Sinh văn bản tự do từ Prompt
     */
    String generateContent(String systemPrompt, String userPrompt);

    /**
     * Sinh phản hồi có cấu trúc theo Java DTO (Structured JSON Output)
     */
    <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass);

    /**
     * Kiểm tra xem mô hình AI LLM có đang hoạt động sẵn sàng hay không
     */
    boolean isAvailable();
}
