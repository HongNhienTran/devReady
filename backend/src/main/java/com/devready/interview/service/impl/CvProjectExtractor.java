package com.devready.interview.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Lấy tên các dự án trong CV để LLM đặt câu hỏi tình huống gắn với dự án ứng viên đã làm.
 * Nguồn ưu tiên: structuredContent (JSON do AI bóc tách) -> mục PROJECTS / DỰ ÁN trong văn bản CV
 * -> dòng dạng nhãn "Dự án: X".
 */
final class CvProjectExtractor {

    static final int MAX_PROJECTS = 3;
    private static final int MAX_NAME_LENGTH = 80;

    /** Dòng mở đầu mục dự án, ví dụ "PROJECTS", "Selected Projects", "DỰ ÁN CÁ NHÂN", "Đồ án:". */
    private static final Pattern SECTION_START = Pattern.compile(
            "(?iu)(?:(?:selected|personal|academic|key|featured|notable|relevant|side|other|technical)\\s+)?projects?"
                    + "(?:\\s*(?:&|and)\\s*[\\p{L}\\s]{0,25})?"
                    + "|(?:các\\s+)?(?:dự\\s*án|đồ\\s*án)(?:\\s+(?:cá nhân|tiêu biểu|nổi bật|đã tham gia|đã thực hiện"
                    + "|thực tế|học tập|nhóm|cá nhân và nhóm))?");

    /** Dòng mở đầu mục khác của CV: gặp là kết thúc mục dự án. */
    private static final Pattern SECTION_END = Pattern.compile(
            "(?iu)^(?:work\\s+|professional\\s+)?(?:experience|education|skills|technical skills|certifications?|certificates?"
                    + "|awards?|achievements?|honors?|activities|extracurricular activities|languages?|references?|interests"
                    + "|hobbies|summary|objective|profile|contact|publications?|volunteer(?:ing|\\s+work)?|courses?|training"
                    + "|khóa học|đào tạo|tình nguyện"
                    + "|học vấn|kinh nghiệm(?:\\s+làm việc)?|kỹ năng(?:\\s+[\\p{L}]+)?|chứng chỉ|giải thưởng|thành tích"
                    + "|hoạt động(?:\\s+[\\p{L}]+)?|ngoại ngữ|sở thích|người tham chiếu|mục tiêu(?:\\s+nghề nghiệp)?|thông tin liên hệ)$");

    private static final Pattern BULLET_START = Pattern.compile("^[•◦▪●○■□►▸➢✓✔*+\\-–—·]");
    private static final Pattern NUMBER_PREFIX = Pattern.compile("^\\d{1,2}[.)]\\s+");

    /** Dòng phụ của dự án (link, mô tả, công nghệ, vai trò), không phải tên dự án. */
    private static final Pattern META_LINE = Pattern.compile(
            "(?iu)^(?:https?://|www\\.|mailto:|tel:)|://|@[\\w-]+\\."
                    + "|^(?:github|gitlab|link|demo|website|url|source|repo|tech|technologies|tech stack|stack"
                    + "|description|role|team size|responsibilities|vai trò|công nghệ|mô tả|chức năng|số thành viên|nhiệm vụ"
                    + "|frontend|backend|mobile|database)\\s*[:(]");

    /** Dòng chỉ ghi vai trò, ví dụ "Frontend Developer, Team Project" hoặc "Thành viên nhóm". */
    private static final Pattern ROLE_LINE = Pattern.compile(
            "(?iu)^[\\p{L}\\s/&,.()\\-]*(?<!\\p{L})(?:developer|engineer|intern|leader|lead|member|designer|tester|programmer"
                    + "|lập trình viên|thành viên|trưởng nhóm)(?!\\p{L})[\\p{L}\\s/&,.()\\-]*$");

    private static final String MONTH =
            "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?|(?:tháng|th)\\s*\\d{1,2}|\\d{1,2}";
    /** Mốc thời gian như "Mar 2026", "09/2025", "2025", "Present", "Hiện tại". */
    private static final Pattern DATE_TOKEN = Pattern.compile(
            "(?iu)(?:(?:" + MONTH + ")\\s*[/.\\-]?\\s*)?(?<!\\d)(?:19|20)\\d{2}(?!\\d)"
                    + "|(?<!\\p{L})(?:present|now|hiện\\s*tại|nay)(?!\\p{L})");

    /** Nhãn "Dự án: X" / "Project: X" trên cùng một dòng (dự phòng khi CV không có mục dự án riêng). */
    private static final Pattern LABELED_PROJECT = Pattern.compile("(?iu)(?:dự\\s*án|đồ\\s*án|project)\\s*:\\s*([^\\n]{3,120})");

    /** Không phải dự án kỹ thuật (học bổng, danh hiệu). */
    private static final Set<String> NON_PROJECT_KEYWORDS = Set.of(
            "học bổng", "scholarship", "khuyến khích", "sinh viên 5 tốt", "sinh viên xuất sắc",
            "khen thưởng", "gpa", "học kỳ", "kỳ học", "danh hiệu", "thành tích học tập");

    /** Tên dự án mẫu do bộ bóc tách cũ sinh ra, không có thật trong CV. */
    private static final String LEGACY_MOCK_PROJECT = "hệ thống phần mềm chính";

    private CvProjectExtractor() {
    }

    /** Tên dự án trong structuredContent (JSON CvStructuredContentDto); rỗng nếu JSON không có hoặc lỗi. */
    static List<String> fromStructuredContent(String structuredJson, ObjectMapper objectMapper) {
        if (structuredJson == null || structuredJson.isBlank() || objectMapper == null) {
            return List.of();
        }
        try {
            JsonNode projects = objectMapper.readTree(structuredJson).path("projects");
            List<String> names = new ArrayList<>();
            if (projects.isArray()) {
                for (JsonNode p : projects) {
                    addName(names, cleanName(p.path("name").asText("")));
                }
            }
            return names;
        } catch (Exception e) {
            return List.of();
        }
    }

    /** Tên dự án tìm trong văn bản CV. */
    static List<String> fromText(String cvText) {
        if (cvText == null || cvText.isBlank()) {
            return List.of();
        }
        List<String> names = fromProjectSection(cvText);
        if (names.isEmpty()) {
            Matcher m = LABELED_PROJECT.matcher(cvText);
            while (m.find() && names.size() < MAX_PROJECTS) {
                addName(names, cleanName(m.group(1)));
            }
        }
        return names;
    }

    private static List<String> fromProjectSection(String cvText) {
        List<String> names = new ArrayList<>();
        boolean inSection = false;
        // CV viết tên dự án in hoa ("E-COMMERCE WEBSITE") thì dòng in hoa tiếp theo vẫn là tên dự án,
        // ngược lại dòng in hoa sau các tên viết thường là tiêu đề mục khác hoặc footer
        boolean uppercaseTitles = true;
        for (String rawLine : cvText.split("\\r?\\n")) {
            String line = rawLine.strip();
            if (line.isEmpty()) {
                continue;
            }
            String header = line.replaceAll("[:：]\\s*$", "").strip();
            if (SECTION_START.matcher(header).matches()) {
                inSection = true;
                continue;
            }
            if (!inSection) {
                continue;
            }
            boolean uppercaseLine = isUppercaseLine(header);
            String name = titleCandidate(line);
            boolean hasName = name != null && !name.isEmpty();
            // Dòng in hoa chỉ ghi ngày hoặc vai trò (hasName = false) không kết thúc mục dự án
            boolean otherSection = SECTION_END.matcher(header).matches()
                    || (uppercaseLine && hasName && !names.isEmpty() && !uppercaseTitles);
            if (otherSection) {
                if (!names.isEmpty()) {
                    break;
                }
                inSection = false;
                continue;
            }
            if (hasName) {
                uppercaseTitles &= uppercaseLine;
                addName(names, name);
                if (names.size() >= MAX_PROJECTS) {
                    break;
                }
            }
        }
        return names;
    }

    /** Dòng toàn chữ in hoa, có ít nhất 4 chữ cái (tiêu đề mục, footer hoặc tên dự án in hoa). */
    private static boolean isUppercaseLine(String line) {
        long letters = line.codePoints().filter(Character::isLetter).count();
        boolean hasLower = line.codePoints().anyMatch(Character::isLowerCase);
        return letters >= 4 && !hasLower;
    }

    /** Tên dự án nếu dòng là dòng tiêu đề dự án, ngược lại null. */
    private static String titleCandidate(String line) {
        if (BULLET_START.matcher(line).find() || META_LINE.matcher(line).find()) {
            return null;
        }
        if (line.contains("|")) {
            // "FitTrack - Workout App | Mobile Developer, Team Project": phần trước '|' là tên
            String beforePipe = cleanName(line.substring(0, line.indexOf('|')));
            // "Frontend Developer | Team Project": dòng vai trò, không phải tên
            return ROLE_LINE.matcher(beforePipe).matches() ? null : beforePipe;
        }
        // Câu mô tả: kết thúc bằng dấu chấm hoặc quá dài
        if (line.endsWith(".") || line.split("\\s+").length > 12) {
            return null;
        }
        // Cắt mốc thời gian: "Ứng dụng đặt lịch (09/2025 - nay)" -> "Ứng dụng đặt lịch"
        String withoutDates = DATE_TOKEN.matcher(line).replaceAll(" ")
                .replaceAll("\\(\\s*[\\-–—/,\\s]*\\)", " ")
                .replaceAll("[\\s\\-–—/,(|]+$", "")
                .strip();
        // Dòng chỉ ghi vai trò, ví dụ "Fullstack Developer Sept 2025 – Dec 2025"
        if (withoutDates.split("\\s+").length <= 6 && ROLE_LINE.matcher(withoutDates).matches()) {
            return null;
        }
        return cleanName(withoutDates);
    }

    private static String cleanName(String raw) {
        if (raw == null) {
            return "";
        }
        String name = NUMBER_PREFIX.matcher(raw.strip()).replaceFirst("");
        name = name.replaceAll("[\\s,;:\\-–—]+$", "").strip();
        if (name.length() > MAX_NAME_LENGTH) {
            name = name.substring(0, MAX_NAME_LENGTH).strip();
        }
        // Chỉ còn mốc thời gian hoặc quá ít chữ -> không phải tên dự án
        String withoutDates = DATE_TOKEN.matcher(name).replaceAll("");
        long letters = withoutDates.codePoints().filter(Character::isLetter).count();
        return letters >= 3 ? name : "";
    }

    private static void addName(List<String> names, String name) {
        if (name == null || name.isBlank() || names.size() >= MAX_PROJECTS) {
            return;
        }
        String lower = name.toLowerCase(Locale.ROOT);
        if (lower.equals(LEGACY_MOCK_PROJECT) || NON_PROJECT_KEYWORDS.stream().anyMatch(lower::contains)) {
            return;
        }
        boolean duplicate = names.stream().anyMatch(n -> n.equalsIgnoreCase(name));
        if (!duplicate) {
            names.add(name);
        }
    }
}
