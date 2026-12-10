package com.devready.interview.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Chuẩn hóa kỹ năng lấy từ CV thành danh sách tên dùng được để khớp category/tags trong Ngân hàng câu hỏi.
 */
final class CvSkillNormalizer {

    /** Bí danh (chữ thường) -> tên category trong ngân hàng câu hỏi. */
    private static final Map<String, String> ALIASES = Map.ofEntries(
            Map.entry("reactjs", "React"),
            Map.entry("react.js", "React"),
            Map.entry("nodejs", "Node.js"),
            Map.entry("node", "Node.js"),
            Map.entry("nextjs", "Next.js"),
            Map.entry("nest", "NestJS"),
            Map.entry("nest.js", "NestJS"),
            Map.entry("nestjs", "NestJS"),
            Map.entry("html5", "HTML"),
            Map.entry("css3", "CSS"),
            Map.entry("go", "Golang"),
            Map.entry("golang", "Golang"),
            Map.entry("js", "JavaScript"),
            Map.entry("ts", "TypeScript"),
            Map.entry("fast api", "FastAPI"),
            Map.entry("csharp", "C#"),
            Map.entry("c sharp", "C#"));

    /** Bí danh quá dễ trùng với từ thường: chỉ áp dụng cho danh sách kỹ năng, không dò trong văn bản tự do. */
    private static final Set<String> AMBIGUOUS_IN_TEXT = Set.of("go", "js", "ts", "node", "nest");

    private static final Pattern PARENTHESES = Pattern.compile("\\([^()]*\\)");

    private CvSkillNormalizer() {
    }

    /**
     * Đọc danh sách kỹ năng: mảng JSON ({@code ["Java","ReactJS"]}) hoặc chuỗi phân tách bằng dấu phẩy,
     * chấm phẩy, xuống dòng. Trả về tên đã chuẩn hóa, bỏ trùng, giữ thứ tự.
     */
    static List<String> fromList(String raw, ObjectMapper objectMapper) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        String trimmed = raw.trim();
        List<String> items = null;
        if (trimmed.startsWith("[")) {
            try {
                items = objectMapper.readValue(trimmed, new TypeReference<List<String>>() {
                });
            } catch (Exception ignored) {
                // Không phải mảng chuỗi JSON hợp lệ: coi như không có danh sách kỹ năng
                return List.of();
            }
        }
        if (items == null) {
            // Bỏ phần trong ngoặc trước khi tách để dấu phẩy bên trong ngoặc không tạo ra kỹ năng rác
            items = Arrays.asList(stripParentheses(trimmed).split("[,;\n]+"));
        }

        Map<String, String> result = new LinkedHashMap<>();
        for (String item : items) {
            String name = normalizeName(item);
            if (!name.isEmpty()) {
                result.putIfAbsent(name.toLowerCase(Locale.ROOT), name);
            }
        }
        return new ArrayList<>(result.values());
    }

    /**
     * Dò trong văn bản CV tự do các category của ngân hàng (và bí danh) xuất hiện trọn từ,
     * theo thứ tự xuất hiện. Cụm dài được ưu tiên ("React Native" không tính thêm "React").
     */
    static List<String> fromFreeText(String text, Collection<String> knownCategories) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        Map<String, String> terms = new HashMap<>();
        ALIASES.forEach((alias, canonical) -> {
            if (!AMBIGUOUS_IN_TEXT.contains(alias)) {
                terms.put(alias, canonical);
            }
        });
        if (knownCategories != null) {
            knownCategories.stream()
                    .filter(c -> c != null && c.trim().length() > 1)
                    .forEach(c -> terms.put(c.trim().toLowerCase(Locale.ROOT), c.trim()));
        }

        record Hit(int start, int end, String name) {
        }
        List<Hit> hits = new ArrayList<>();
        terms.forEach((term, canonical) -> {
            Matcher m = Pattern.compile("(?<![\\p{L}\\p{N}])" + Pattern.quote(term) + "(?![\\p{L}\\p{N}])",
                    Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE).matcher(text);
            while (m.find()) {
                hits.add(new Hit(m.start(), m.end(), canonical));
            }
        });
        hits.sort(Comparator.comparingInt(Hit::start).thenComparing(h -> h.start() - h.end()));

        Set<String> result = new LinkedHashSet<>();
        int coveredUntil = 0;
        for (Hit hit : hits) {
            if (hit.start() >= coveredUntil) {
                result.add(hit.name());
                coveredUntil = hit.end();
            }
        }
        return new ArrayList<>(result);
    }

    private static String normalizeName(String raw) {
        if (raw == null) {
            return "";
        }
        // Dấu phẩy còn lại bị thay bằng khoảng trắng vì danh sách trả về được nối bằng dấu phẩy
        String name = stripParentheses(raw).replace(',', ' ').replaceAll("\\s+", " ").trim();
        return ALIASES.getOrDefault(name.toLowerCase(Locale.ROOT), name);
    }

    private static String stripParentheses(String value) {
        return PARENTHESES.matcher(value).replaceAll(" ");
    }
}
