package com.devready.common.enums;

import lombok.Getter;

@Getter
public enum InterviewModule {
    FUNDAMENTALS("Nền tảng kỹ thuật cốt lõi", 3.0, 3.5),
    PROBLEM_SOLVING("Tư duy giải quyết vấn đề", 4.5, 5.0),
    CODE_READING("Đọc hiểu mã nguồn", 3.5, 4.0),
    DEBUGGING("Phân tích & khắc phục lỗi", 4.5, 5.0),
    CODING("Lập trình thực chiến", 7.0, 8.5),
    TESTING("Kiểm thử & chất lượng phần mềm", 3.5, 4.0),
    PROJECT_EXPERIENCE("Kinh nghiệm dự án thực tế", 3.5, 4.0),
    LEARNING_OWNERSHIP("Khả năng học hỏi & Tinh thần trách nhiệm", 3.0, 3.5);

    private final String description;
    private final double internDurationMinutes;
    private final double fresherDurationMinutes;

    InterviewModule(String description, double internDurationMinutes, double fresherDurationMinutes) {
        this.description = description;
        this.internDurationMinutes = internDurationMinutes;
        this.fresherDurationMinutes = fresherDurationMinutes;
    }

    public double getEstimatedDuration(String level) {
        if (level != null && level.toUpperCase().contains("INTERN")) {
            return this.internDurationMinutes;
        }
        return this.fresherDurationMinutes;
    }

    public static InterviewModule fromString(String name) {
        if (name == null || name.isBlank()) {
            return FUNDAMENTALS;
        }
        String clean = name.trim().toUpperCase().replace("-", "_").replace(" ", "_");
        for (InterviewModule m : values()) {
            if (m.name().equalsIgnoreCase(clean)) {
                return m;
            }
        }
        return FUNDAMENTALS;
    }
}
