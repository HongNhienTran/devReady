package com.devready.interview.service;

/**
 * Bộ làm sạch văn bản câu hỏi trước khi đưa vào Voice Engine.
 * Giữ nguyên 100% từ ngữ tiếng Anh và thuật ngữ IT nguyên bản (Garbage Collection, Spring Boot, API, Docker...)
 * để mô hình AI Neural (Microsoft Hoài My/Nam Minh) tự động phát âm chuẩn tiếng Anh bản xứ,
 * tuyệt đối không phiên âm bồi làm sai lệch cách phát âm.
 */
public final class ItSpeechNormalizer {

    private ItSpeechNormalizer() {}

    /**
     * Làm sạch các ký tự định dạng Markdown, giữ nguyên toàn bộ văn bản và từ ngữ tiếng Anh gốc.
     */
    public static String normalize(String input) {
        if (input == null || input.isBlank()) {
            return "";
        }

        String s = input.trim();

        // 1. Thay thế các khối code block markdown ```...``` bằng lời giải thích ngắn gọn
        s = s.replaceAll("(?s)```.*?```", " đoạn mã minh họa ");

        // 2. Làm sạch markdown in đậm, in nghiêng, backtick mà vẫn giữ nguyên từ vựng bên trong
        s = s.replaceAll("\\*\\*(.*?)\\*\\*", "$1");
        s = s.replaceAll("\\*(.*?)\\*", "$1");
        s = s.replaceAll("`([^`]+)`", "$1");
        s = s.replaceAll("#{1,6}\\s*", "");
        s = s.replaceAll("^\\s*[-*•]\\s*", "");

        // 3. Chuẩn hóa khoảng trắng thừa
        s = s.replaceAll("\\s+", " ").trim();

        return s;
    }
}
