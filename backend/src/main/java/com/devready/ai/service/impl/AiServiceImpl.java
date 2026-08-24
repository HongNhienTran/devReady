package com.devready.ai.service.impl;

import com.devready.ai.service.AiService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Hiện thực hóa cổng kết nối AI Gateway bằng Spring AI ChatClient
 */
@Slf4j
@Service
public class AiServiceImpl implements AiService {

    private final ObjectProvider<ChatModel> chatModelProvider;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AiServiceImpl(ObjectProvider<ChatModel> chatModelProvider) {
        this.chatModelProvider = chatModelProvider;
    }

    @Override
    public boolean isAvailable() {
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        return chatModel != null;
    }

    @Override
    public String generateContent(String systemPrompt, String userPrompt) {
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel == null) {
            log.warn(">>> [AiService] ChatModel chưa sẵn sàng. Trả về rỗng.");
            return "";
        }

        try {
            ChatClient chatClient = ChatClient.create(chatModel);
            Prompt prompt = new Prompt(List.of(new SystemMessage(systemPrompt), new UserMessage(userPrompt)));
            return chatClient.prompt(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.error(">>> [AiService Error] Lỗi khi gọi ChatModel: {}", e.getMessage(), e);
            return "";
        }
    }

    @Override
    public <T> T generateStructured(String systemPrompt, String userPrompt, Class<T> targetClass) {
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel == null) {
            log.warn(">>> [AiService] ChatModel chưa sẵn sàng để sinh cấu trúc {}", targetClass.getSimpleName());
            return null;
        }

        try {
            ChatClient chatClient = ChatClient.create(chatModel);
            log.info(">>> [AiService] Đang gửi yêu cầu sinh Structured Output cho lớp: {}", targetClass.getSimpleName());

            Prompt prompt = new Prompt(List.of(new SystemMessage(systemPrompt), new UserMessage(userPrompt)));
            String rawContent = chatClient.prompt(prompt)
                    .call()
                    .content();

            if (rawContent == null || rawContent.isBlank()) {
                return null;
            }

            // Làm sạch markdown tags nếu LLM có sinh ```json ... ```
            String cleanJson = rawContent
                    .replaceAll("(?s)```json\\s*(.*?)\\s*```", "$1")
                    .replaceAll("```", "")
                    .trim();

            return objectMapper.readValue(cleanJson, targetClass);
        } catch (Exception e) {
            log.warn(">>> [AiService Warning] Lỗi khi parse Structured Output từ LLM: {}", e.getMessage());
            return null;
        }
    }
}
