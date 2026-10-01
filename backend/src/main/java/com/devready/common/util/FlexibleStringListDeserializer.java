package com.devready.common.util;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

/**
 * Deserializer linh hoạt cho List<String>, chấp nhận cả mảng String lẫn mảng Object do các LLM (Ollama, Gemini) sinh ra.
 * Ví dụ: Chuyển {"type": "...", "description": "..."} thành chuỗi text thay vì ném lỗi MismatchedInputException.
 */
public class FlexibleStringListDeserializer extends JsonDeserializer<List<String>> {

    @Override
    public List<String> deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        JsonNode node = p.getCodec().readTree(p);
        List<String> result = new ArrayList<>();

        if (node == null || node.isNull()) {
            return result;
        }

        if (node.isArray()) {
            for (JsonNode item : node) {
                String parsed = extractStringFromNode(item);
                if (parsed != null && !parsed.isBlank()) {
                    result.add(parsed.trim());
                }
            }
        } else if (node.isTextual()) {
            result.add(node.asText().trim());
        } else if (node.isObject()) {
            String parsed = extractStringFromNode(node);
            if (parsed != null && !parsed.isBlank()) {
                result.add(parsed.trim());
            }
        }

        return result;
    }

    private String extractStringFromNode(JsonNode item) {
        if (item == null || item.isNull()) return null;

        if (item.isTextual()) {
            return item.asText();
        }

        if (item.isObject()) {
            if (item.hasNonNull("description")) {
                return item.get("description").asText();
            }
            if (item.hasNonNull("text")) {
                return item.get("text").asText();
            }
            if (item.hasNonNull("content")) {
                return item.get("content").asText();
            }
            if (item.hasNonNull("point")) {
                return item.get("point").asText();
            }
            if (item.hasNonNull("value")) {
                return item.get("value").asText();
            }
            if (item.hasNonNull("rewrite")) {
                return item.get("rewrite").asText();
            }
            if (item.hasNonNull("before") && item.hasNonNull("after")) {
                return "Before: '" + item.get("before").asText() + "' -> After (Google XYZ): '" + item.get("after").asText() + "'";
            }

            // Ghép các trường text lại
            StringBuilder sb = new StringBuilder();
            Iterator<Map.Entry<String, JsonNode>> fields = item.fields();
            while (fields.hasNext()) {
                Map.Entry<String, JsonNode> entry = fields.next();
                if (entry.getValue().isTextual()) {
                    if (sb.length() > 0) sb.append(": ");
                    sb.append(entry.getValue().asText());
                }
            }
            return sb.length() > 0 ? sb.toString() : item.toString();
        }

        return item.asText();
    }
}
