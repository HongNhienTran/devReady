package com.devready.common.enums;

import java.util.Locale;

/**
 * Độ khó của một câu hỏi trong Ngân hàng câu hỏi phỏng vấn.
 */
public enum DifficultyLevel {
    BASIC("Cơ bản", "CƠ BẢN"),
    INTERMEDIATE("Trung bình", "TRUNG BÌNH"),
    ADVANCED("Nâng cao", "NÂNG CAO");

    private final String label;
    private final String legacyLabel;

    DifficultyLevel(String label, String legacyLabel) {
        this.label = label;
        this.legacyLabel = legacyLabel;
    }

    /** Nhãn tiếng Việt hiển thị (Cơ bản / Trung bình / Nâng cao). */
    public String getLabel() {
        return label;
    }

    /** Nhãn viết hoa dùng trong luồng phỏng vấn hiện tại (CƠ BẢN / TRUNG BÌNH / NÂNG CAO). */
    public String getLegacyLabel() {
        return legacyLabel;
    }

    /** Độ khó này có cao hơn hẳn {@code other} hay không (thứ tự BASIC < INTERMEDIATE < ADVANCED). */
    public boolean isHarderThan(DifficultyLevel other) {
        return other != null && this.ordinal() > other.ordinal();
    }

    /** Độ khó thấp hơn đúng một bậc, hoặc null nếu đã là BASIC. */
    public DifficultyLevel oneLevelLower() {
        return this == BASIC ? null : values()[this.ordinal() - 1];
    }

    /**
     * Kiểm tra nghiêm ngặt cho API CRUD & bộ lọc mới: chỉ chấp nhận BASIC, INTERMEDIATE, ADVANCED.
     */
    public static DifficultyLevel fromStrict(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        return switch (raw.trim().toUpperCase(Locale.ROOT)) {
            case "BASIC" -> BASIC;
            case "INTERMEDIATE" -> INTERMEDIATE;
            case "ADVANCED" -> ADVANCED;
            default -> null;
        };
    }

    /**
     * Chấp nhận mã chuẩn hoặc nhãn tiếng Việt tương ứng (dùng cho cột difficultyLevel khi Import Excel),
     * nhưng vẫn từ chối các giá trị cấp bậc như INTERN / FRESHER / JUNIOR.
     */
    public static DifficultyLevel fromStrictOrLabel(String raw) {
        DifficultyLevel strict = fromStrict(raw);
        if (strict != null) {
            return strict;
        }
        String key = TargetLevel.normalizeKey(raw);
        if (key == null) {
            return null;
        }
        return switch (key) {
            case "BASIC", "CO BAN" -> BASIC;
            case "INTERMEDIATE", "TRUNG BINH" -> INTERMEDIATE;
            case "ADVANCED", "NANG CAO" -> ADVANCED;
            default -> null;
        };
    }

    /**
     * Chuẩn hóa giá trị cũ (kể cả giá trị cũ là cấp bậc) về DifficultyLevel.
     * Quy tắc tương thích dữ liệu cũ: INTERN -> BASIC, FRESHER -> INTERMEDIATE, JUNIOR -> ADVANCED.
     */
    public static DifficultyLevel resolveLegacy(String raw) {
        DifficultyLevel strictOrLabel = fromStrictOrLabel(raw);
        if (strictOrLabel != null) {
            return strictOrLabel;
        }
        String key = TargetLevel.normalizeKey(raw);
        if (key == null) {
            return null;
        }
        return switch (key) {
            case "INTERN", "BEGINNER", "EASY", "DE" -> BASIC;
            case "FRESHER", "MEDIUM", "KHA" -> INTERMEDIATE;
            case "HARD", "KHO", "JUNIOR" -> ADVANCED;
            default -> null;
        };
    }
}
