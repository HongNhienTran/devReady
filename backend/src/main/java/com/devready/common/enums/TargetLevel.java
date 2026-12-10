package com.devready.common.enums;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Cấp bậc ứng viên mà một câu hỏi trong Ngân hàng câu hỏi hướng tới.
 */
public enum TargetLevel {
    INTERN,
    FRESHER;

    /**
     * Kiểm tra nghiêm ngặt cho CRUD & bộ lọc mới: chỉ chấp nhận INTERN hoặc FRESHER.
     */
    public static TargetLevel fromStrict(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        return switch (raw.trim().toUpperCase(Locale.ROOT)) {
            case "INTERN" -> INTERN;
            case "FRESHER" -> FRESHER;
            default -> null;
        };
    }

    /**
     * Chuẩn hóa giá trị cũ (trộn lẫn cả cấp bậc lẫn độ khó) về TargetLevel.
     * Quy tắc tương thích dữ liệu cũ:
     * - CƠ BẢN / BASIC / INTERN -> INTERN
     * - TRUNG BÌNH / INTERMEDIATE / NÂNG CAO / ADVANCED / FRESHER -> FRESHER
     */
    public static TargetLevel resolveLegacy(String raw) {
        TargetLevel strict = fromStrict(raw);
        if (strict != null) {
            return strict;
        }
        String key = normalizeKey(raw);
        if (key == null) {
            return null;
        }
        return switch (key) {
            case "INTERN", "CO BAN", "BASIC", "BEGINNER", "EASY", "DE" -> INTERN;
            case "FRESHER", "TRUNG BINH", "INTERMEDIATE", "MEDIUM", "KHA",
                 "NANG CAO", "ADVANCED", "HARD", "KHO", "JUNIOR" -> FRESHER;
            default -> null;
        };
    }

    /**
     * Ánh xạ cấp bậc của phiên phỏng vấn (chuỗi tự do) về TargetLevel; mặc định FRESHER.
     */
    public static TargetLevel fromSessionLevel(String sessionLevel) {
        if (sessionLevel != null && sessionLevel.toUpperCase(Locale.ROOT).contains("INTERN")) {
            return INTERN;
        }
        return FRESHER;
    }

    public String getLabel() {
        return this == INTERN ? "Intern" : "Fresher";
    }

    /** Độ khó cao nhất được phép giao cho cấp bậc này (INTERN: Trung bình, FRESHER: Nâng cao). */
    public DifficultyLevel maxDifficulty() {
        return this == INTERN ? DifficultyLevel.INTERMEDIATE : DifficultyLevel.ADVANCED;
    }

    /** Cấp bậc này có được phép nhận câu ở độ khó {@code difficulty} hay không. */
    public boolean allows(DifficultyLevel difficulty) {
        return difficulty != null && !difficulty.isHarderThan(maxDifficulty());
    }

    static String normalizeKey(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String noAccent = Normalizer.normalize(raw.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'D');
        return noAccent.toUpperCase(Locale.ROOT).replaceAll("[\\s_\\-]+", " ").trim();
    }
}
