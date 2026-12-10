package com.devready.ai.service.impl;

import com.devready.ai.service.AiTask;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class AiServiceRouteTest {

    private static List<String> chain(AiServiceImpl service, AiTask task) {
        List<?> targets = ReflectionTestUtils.invokeMethod(service, "chainFor", task);
        return targets.stream().map(Object::toString).toList();
    }

    private static AiServiceImpl service(String finalReportRoute) {
        AiServiceImpl service = new AiServiceImpl();
        ReflectionTestUtils.setField(service, "preferredProvider", "gemini");
        ReflectionTestUtils.setField(service, "geminiModel", "flash-lite");
        ReflectionTestUtils.setField(service, "groqModel", "openai/gpt-oss-120b");
        ReflectionTestUtils.setField(service, "ollamaModel", "llama3:8b");
        ReflectionTestUtils.setField(service, "finalReportRoute", finalReportRoute);
        service.init();
        return service;
    }

    @Test
    void routeGoesFirstThenDefaultsWithoutDuplicates() {
        AiServiceImpl service = service("gemini:pro, ollama:llama3:8b, sai-cu-phap, gemini:flash-lite");

        assertEquals(
                List.of("Gemini(pro)", "Ollama(llama3:8b)", "Gemini(flash-lite)", "Groq(openai/gpt-oss-120b)"),
                chain(service, AiTask.FINAL_REPORT));
    }

    @Test
    void emptyRouteKeepsDefaultOrder() {
        AiServiceImpl service = service("");

        assertEquals(
                List.of("Gemini(flash-lite)", "Groq(openai/gpt-oss-120b)", "Ollama(llama3:8b)"),
                chain(service, AiTask.FINAL_REPORT));
    }
}
