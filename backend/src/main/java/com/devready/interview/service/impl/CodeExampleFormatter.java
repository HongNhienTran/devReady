package com.devready.interview.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Chuyển marker {@code {{code:id}}} của Ngân hàng câu hỏi thành khối mã Markdown (```lang ... ```),
 * định dạng mà giao diện phỏng vấn hiển thị được. Mã nguồn lấy từ cột {@code code_examples}
 * (mảng JSON {@code [{"id","language","code"}]}).
 */
final class CodeExampleFormatter {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final Pattern MARKER = Pattern.compile("\\{\\{code:([a-zA-Z0-9_-]+)}}");
    /** Định dạng cũ lưu trong phiên: đáp án nối thẳng chuỗi JSON của code_examples. */
    private static final String LEGACY_JSON_HEADER = "Ví dụ code:\n";
    private static final String APPENDED_HEADER = "*Ví dụ mã nguồn minh họa";

    record CodeExample(String id, String language, String code) {
    }

    private CodeExampleFormatter() {
    }

    /** {@code true} nếu văn bản còn marker hoặc chuỗi JSON thô, chưa hiển thị được cho người dùng. */
    static boolean needsRendering(String text) {
        return text != null && (MARKER.matcher(text).find() || text.contains(LEGACY_JSON_HEADER));
    }

    /** Nội dung câu hỏi: chỉ thay marker bằng khối mã tại đúng vị trí đã khai báo. */
    static String renderQuestion(String question, String codeJson) {
        return replaceMarkers(question, byId(parse(codeJson)));
    }

    /**
     * Đáp án mẫu: thay marker tại chỗ; mã không được marker nào (trong đáp án lẫn câu hỏi) nhắc tới
     * được nối vào cuối.
     */
    static String renderAnswer(String answer, String question, String codeJson) {
        List<CodeExample> codes = parse(codeJson);
        String text = answer != null ? answer.trim() : "";
        Set<String> referenced = markerIds(text);
        referenced.addAll(markerIds(question));

        StringBuilder result = new StringBuilder(replaceMarkers(text, byId(codes)));
        for (CodeExample example : codes) {
            if (!referenced.contains(example.id())) {
                if (!result.isEmpty()) {
                    result.append("\n\n");
                }
                result.append(APPENDED_HEADER).append(':').append("*\n").append(fence(example));
            }
        }
        return result.toString();
    }

    /**
     * Chuyển đáp án đã lưu trong phiên theo định dạng cũ.
     *
     * @param bankCodeJson code_examples của câu hỏi trong ngân hàng, dùng khi văn bản không tự kèm JSON
     */
    static String renderStoredAnswer(String stored, String bankCodeJson) {
        if (!needsRendering(stored)) {
            return stored;
        }
        String text = stored;
        String codeJson = bankCodeJson;
        int header = stored.lastIndexOf(LEGACY_JSON_HEADER);
        if (header >= 0) {
            String suffix = stored.substring(header + LEGACY_JSON_HEADER.length()).trim();
            if (suffix.startsWith("[")) {
                text = stored.substring(0, header);
                codeJson = suffix;
            }
        }
        // Bản cũ của đáp án gợi ý đã nối sẵn khối mã ở cuối: bỏ khối nào sẽ được chèn tại marker để không lặp
        Set<String> referenced = markerIds(text);
        for (CodeExample example : parse(codeJson)) {
            if (referenced.contains(example.id())) {
                text = text.replaceAll("\\s*" + Pattern.quote(APPENDED_HEADER) + " \\([^)\\n]*\\):\\*\\s*```[^\\n]*\\n"
                        + Pattern.quote(example.code().trim()) + "\\s*```", "");
            }
        }
        // Chỉ nối thêm mã không được nhắc tới khi chính văn bản mang theo JSON; nếu không thì giữ nguyên phần đã lưu
        return header >= 0 ? renderAnswer(text, null, codeJson) : replaceMarkers(text, byId(parse(codeJson)));
    }

    static List<CodeExample> parse(String codeJson) {
        if (codeJson == null || codeJson.isBlank() || "[]".equals(codeJson.trim())) {
            return List.of();
        }
        String raw = codeJson.trim();
        try {
            JsonNode root = MAPPER.readTree(raw);
            if (root.isArray() || root.isObject()) {
                List<CodeExample> result = new ArrayList<>();
                int index = 0;
                for (JsonNode node : root.isArray() ? root : List.of(root)) {
                    index++;
                    String code = node.path("code").asText("");
                    if (!code.isBlank()) {
                        result.add(new CodeExample(node.path("id").asText("code-" + index),
                                node.path("language").asText(""), code));
                    }
                }
                return result;
            }
        } catch (JsonProcessingException e) {
            // Dữ liệu cũ lưu mã dạng văn bản thuần
        }
        return List.of(new CodeExample("code-1", "", raw));
    }

    private static Set<String> markerIds(String text) {
        Set<String> ids = new HashSet<>();
        if (text != null) {
            Matcher matcher = MARKER.matcher(text);
            while (matcher.find()) {
                ids.add(matcher.group(1));
            }
        }
        return ids;
    }

    private static Map<String, CodeExample> byId(List<CodeExample> codes) {
        Map<String, CodeExample> map = new HashMap<>();
        codes.forEach(code -> map.putIfAbsent(code.id(), code));
        return map;
    }

    /** Marker không có mã tương ứng bị loại bỏ, không để lộ cú pháp nội bộ cho ứng viên. */
    private static String replaceMarkers(String text, Map<String, CodeExample> codes) {
        if (text == null) {
            return "";
        }
        Matcher matcher = MARKER.matcher(text);
        StringBuilder result = new StringBuilder();
        int last = 0;
        while (matcher.find()) {
            appendText(result, text.substring(last, matcher.start()));
            CodeExample example = codes.get(matcher.group(1));
            if (example != null) {
                appendBlock(result, fence(example));
            }
            last = matcher.end();
        }
        if (last == 0) {
            return text;
        }
        appendText(result, text.substring(last));
        return result.toString().trim();
    }

    private static void appendText(StringBuilder result, String segment) {
        String clean = segment.replaceAll("^\\n+|\\n+$", "");
        if (!clean.isBlank()) {
            appendBlock(result, clean);
        }
    }

    private static void appendBlock(StringBuilder result, String block) {
        if (!result.isEmpty()) {
            result.append("\n\n");
        }
        result.append(block);
    }

    private static String fence(CodeExample example) {
        String language = example.language().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9#+_-]", "");
        String code = example.code().replace("\r\n", "\n").replaceAll("^\\n+", "").stripTrailing();
        return "```" + language + "\n" + code + "\n```";
    }
}
