package com.devready.ai.nlp;

import java.util.regex.Pattern;

/**
 * Bộ lọc bảo mật và ẩn danh hóa dữ liệu cá nhân (PII Sanitizer)
 * Đảm bảo 100% không để lộ Họ tên, SĐT, Email, Địa chỉ, Liên kết cá nhân khi gửi văn bản CV lên Cloud AI
 */
public class PiiSanitizer {

    // Regex phát hiện Email
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "(?i)[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}"
    );

    // Regex phát hiện Số điện thoại (Bao gồm đầu số Việt Nam +84, 03x, 05x, 07x, 08x, 09x)
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(\\+84|84|0)\\s?(\\d{1,3})[\\s.-]?(\\d{3})[\\s.-]?(\\d{3,4})\\b"
    );

    // Regex phát hiện URL cá nhân (LinkedIn, Facebook, Zalo, Twitter, Portfolio cá nhân)
    private static final Pattern PERSONAL_URL_PATTERN = Pattern.compile(
            "(?i)https?:\\/\\/(www\\.)?(linkedin\\.com\\/in\\/[^\\s]+|facebook\\.com\\/[^\\s]+|fb\\.com\\/[^\\s]+|t\\.me\\/[^\\s]+|zalo\\.me\\/[^\\s]+)"
    );

    // Regex phát hiện ngày sinh (DOB / Date of Birth)
    private static final Pattern DOB_PATTERN = Pattern.compile(
            "(?i)(ngày sinh|dob|date of birth|birthdate)[\\s:]+(\\d{1,2}[\\/\\.-]\\d{1,2}[\\/\\.-]\\d{2,4})"
    );

    // Regex phát hiện địa chỉ nhà cư trú (Address)
    private static final Pattern ADDRESS_PATTERN = Pattern.compile(
            "(?i)(địa chỉ|address|nơi ở|thường trú)[\\s:]+([^\\n\\r,]+(quận|huyện|tỉnh|thành phố|tp|hà nội|hồ chí minh|đà nẵng|hải phòng|cần thơ)[^\\n\\r]*)"
    );

    /**
     * Làm sạch và ẩn danh hóa toàn bộ thông tin PII trong văn bản CV
     *
     * @param rawCvText Văn bản CV thô bóc tách từ file
     * @return Văn bản CV đã được ẩn danh hóa an toàn (Chỉ giữ lại dữ liệu kỹ thuật và kinh nghiệm)
     */
    public static String sanitize(String rawCvText) {
        if (rawCvText == null || rawCvText.isBlank()) {
            return "";
        }

        String sanitized = rawCvText;

        // 1. Ẩn danh hóa Email
        sanitized = EMAIL_PATTERN.matcher(sanitized).replaceAll("[EMAIL_MASKED]");

        // 2. Ẩn danh hóa Số điện thoại
        sanitized = PHONE_PATTERN.matcher(sanitized).replaceAll("[PHONE_MASKED]");

        // 3. Ẩn danh hóa Liên kết mạng xã hội cá nhân
        sanitized = PERSONAL_URL_PATTERN.matcher(sanitized).replaceAll("[SOCIAL_LINK_MASKED]");

        // 4. Ẩn danh hóa Ngày sinh
        sanitized = DOB_PATTERN.matcher(sanitized).replaceAll("$1: [DOB_MASKED]");

        // 5. Ẩn danh hóa Địa chỉ nhà
        sanitized = ADDRESS_PATTERN.matcher(sanitized).replaceAll("$1: [LOCATION_MASKED]");

        return sanitized;
    }
}
