package com.devready.ai.service;

import com.fasterxml.jackson.databind.JsonNode;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;
import java.lang.reflect.Parameter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.function.Supplier;

/**
 * Quản lý và định nghĩa tất cả các công cụ (Tool Calling / Function Calling)
 * dành cho AI Agent trong quá trình suy luận.
 */
public record AiTool(
        String name,
        String description,
        Map<String, Object> parametersSchema,
        Function<JsonNode, String> executor
) {

    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    public @interface Tool {
        String name();
        String description();
    }

    @Target(ElementType.PARAMETER)
    @Retention(RetentionPolicy.RUNTIME)
    public @interface ToolParam {
        String name();
        String description();
        boolean required() default true;
    }

    // =========================================================================
    // DANH SÁCH CÁC @Tool PHỤC VỤ AI AGENT PHỎNG VẤN (TẬP TRUNG TẠI ĐÂY)
    // =========================================================================
    public static class InterviewAgentTools {
        private final Supplier<String> pastWeaknessesProvider;
        private final Function<String, String> rubricRagProvider;

        public InterviewAgentTools(Supplier<String> pastWeaknessesProvider,
                                   Function<String, String> rubricRagProvider) {
            this.pastWeaknessesProvider = pastWeaknessesProvider;
            this.rubricRagProvider = rubricRagProvider;
        }

        @Tool(
                name = "get_candidate_past_weaknesses",
                description = "Tra cứu danh sách các điểm yếu kỹ thuật của ứng viên trong các buổi phỏng vấn gần nhất để ưu tiên kiểm tra lại."
        )
        public String getCandidatePastWeaknesses() {
            return pastWeaknessesProvider != null ? pastWeaknessesProvider.get() : "{\"weaknesses\": []}";
        }

        @Tool(
                name = "lookup_question_bank_rubric",
                description = "Tra cứu câu hỏi mẫu và barem đáp án chuẩn từ Ngân hàng câu hỏi nội bộ bằng Hybrid RAG theo chủ đề."
        )
        public String lookupQuestionBankRubric(
                @ToolParam(name = "topicQuery", description = "Chủ đề hoặc khái niệm kỹ thuật cần tra cứu barem")
                String topicQuery
        ) {
            if (rubricRagProvider == null || topicQuery == null || topicQuery.isBlank()) {
                return "{}";
            }
            return rubricRagProvider.apply(topicQuery);
        }
    }

    /**
     * Khởi tạo bộ công cụ phỏng vấn từ các hàm gắn {@link Tool} ngay trong {@link AiTool}.
     */
    public static List<AiTool> createInterviewTools(
            Supplier<String> pastWeaknessesProvider,
            Function<String, String> rubricRagProvider
    ) {
        return from(new InterviewAgentTools(pastWeaknessesProvider, rubricRagProvider));
    }

    public String executeSafely(JsonNode arguments) {
        if (executor == null) {
            return "{}";
        }
        try {
            String res = executor.apply(arguments);
            return (res != null && !res.isBlank()) ? res : "{}";
        } catch (Exception e) {
            return "{\"error\": \"" + e.getMessage() + "\"}";
        }
    }

    /**
     * Quét tự động các phương thức gắn {@link Tool} và {@link ToolParam} để sinh JSON Schema cho LLM.
     */
    public static List<AiTool> from(Object toolBean) {
        if (toolBean == null) {
            return List.of();
        }
        List<AiTool> tools = new ArrayList<>();
        for (Method method : toolBean.getClass().getDeclaredMethods()) {
            Tool toolAnnotation = method.getAnnotation(Tool.class);
            if (toolAnnotation == null) {
                continue;
            }
            method.setAccessible(true);
            Parameter[] parameters = method.getParameters();

            tools.add(new AiTool(
                    toolAnnotation.name(),
                    toolAnnotation.description(),
                    buildSchema(parameters),
                    argsNode -> invokeToolMethod(toolBean, method, parameters, argsNode)
            ));
        }
        return tools;
    }

    private static Map<String, Object> buildSchema(Parameter[] parameters) {
        Map<String, Object> properties = new LinkedHashMap<>();
        List<String> requiredParams = new ArrayList<>();

        for (Parameter param : parameters) {
            ToolParam ann = param.getAnnotation(ToolParam.class);
            String name = resolveParamName(param, ann);
            String desc = ann != null ? ann.description() : name;

            properties.put(name, Map.of("type", "string", "description", desc));
            if (ann == null || ann.required()) {
                requiredParams.add(name);
            }
        }

        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "object");
        schema.put("properties", properties);
        if (!requiredParams.isEmpty()) {
            schema.put("required", requiredParams);
        }
        return schema;
    }

    private static String invokeToolMethod(Object target, Method method, Parameter[] parameters, JsonNode argsNode) {
        try {
            Object[] invokeArgs = new Object[parameters.length];
            for (int i = 0; i < parameters.length; i++) {
                String paramName = resolveParamName(parameters[i], parameters[i].getAnnotation(ToolParam.class));
                invokeArgs[i] = (argsNode != null) ? argsNode.path(paramName).asText("") : "";
            }
            Object result = method.invoke(target, invokeArgs);
            return result != null ? result.toString() : "{}";
        } catch (Exception e) {
            Throwable cause = (e.getCause() != null) ? e.getCause() : e;
            return "{\"error\": \"" + cause.getMessage() + "\"}";
        }
    }

    private static String resolveParamName(Parameter param, ToolParam ann) {
        return (ann != null && !ann.name().isBlank()) ? ann.name().trim() : param.getName();
    }
}
