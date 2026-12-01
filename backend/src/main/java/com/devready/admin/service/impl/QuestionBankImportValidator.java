package com.devready.admin.service.impl;

import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse.FieldError;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.Position;
import com.devready.common.enums.TargetLevel;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Kiểm tra cấu trúc & dữ liệu file Excel Import Ngân hàng câu hỏi (11 cột chuẩn).
 * Không hỗ trợ định dạng cũ, không alias tên cột, không suy luận hay tự đặt giá trị mặc định cho cấp bậc/độ khó.
 */
final class QuestionBankImportValidator {

    /** Đúng 11 cột được chấp nhận (thứ tự trong file có thể khác). */
    static final List<String> EXPECTED_HEADERS = List.of(
            "position", "category", "targetLevel", "difficultyLevel", "questionType", "module_hint",
            "content", "sampleAnswer", "expectedKeywords", "codeSnippet", "source");

    static final Set<String> VALID_QUESTION_TYPES = Set.of("TECHNICAL", "CODING", "SITUATIONAL", "BEHAVIORAL", "WARM_UP");

    static final int MAX_CATEGORY_LENGTH = 100;
    static final int MAX_POSITIONS_LENGTH = 255;

    private static final Pattern CODE_MARKER = Pattern.compile("\\{\\{code:([a-zA-Z0-9_-]+)\\}\\}");
    private static final ObjectMapper JSON = new ObjectMapper();

    private QuestionBankImportValidator() {
    }

    /** Dữ liệu một dòng sau khi kiểm tra; các trường đã chuẩn hóa chỉ có ý nghĩa khi {@code errors} rỗng. */
    record ValidatedRow(
            int rowNumber,
            List<FieldError> errors,
            String question,
            String answerDetail,
            String codeExamples,
            String category,
            String tags,
            String targetPositions,
            TargetLevel targetLevel,
            DifficultyLevel difficultyLevel,
            String questionType,
            InterviewModule moduleHint,
            String source,
            String duplicateKey) {
    }

    /**
     * Kiểm tra dòng tiêu đề: phải có đủ và chỉ có đúng 11 cột chuẩn (so khớp không phân biệt hoa/thường),
     * không trùng tên cột.
     */
    static List<String> validateHeaders(List<String> headers) {
        List<String> errors = new ArrayList<>();
        if (headers == null || headers.isEmpty()) {
            errors.add("Thiếu dòng tiêu đề (dòng 1). File phải có đúng 11 cột: " + String.join(", ", EXPECTED_HEADERS) + ".");
            return errors;
        }

        Map<String, String> expectedByKey = new LinkedHashMap<>();
        EXPECTED_HEADERS.forEach(h -> expectedByKey.put(h.toLowerCase(Locale.ROOT), h));

        Map<String, Integer> counts = new LinkedHashMap<>();
        List<String> unknown = new ArrayList<>();
        for (String raw : headers) {
            String h = raw == null ? "" : raw.trim();
            if (h.isEmpty()) {
                continue;
            }
            String key = h.toLowerCase(Locale.ROOT);
            if (expectedByKey.containsKey(key)) {
                counts.merge(key, 1, Integer::sum);
            } else {
                unknown.add(h);
            }
        }

        List<String> missing = expectedByKey.entrySet().stream()
                .filter(e -> !counts.containsKey(e.getKey()))
                .map(Map.Entry::getValue)
                .toList();
        List<String> duplicated = counts.entrySet().stream()
                .filter(e -> e.getValue() > 1)
                .map(e -> expectedByKey.get(e.getKey()))
                .toList();

        if (!missing.isEmpty()) {
            errors.add("Thiếu cột bắt buộc: " + String.join(", ", missing) + ".");
        }
        if (!unknown.isEmpty()) {
            errors.add("Cột không được hỗ trợ: " + String.join(", ", unknown)
                    + ". Chỉ chấp nhận đúng 11 cột: " + String.join(", ", EXPECTED_HEADERS) + ".");
        }
        if (!duplicated.isEmpty()) {
            errors.add("Tên cột bị lặp lại: " + String.join(", ", duplicated) + ".");
        }
        return errors;
    }

    /** Kiểm tra & chuẩn hóa dữ liệu một dòng. */
    static ValidatedRow validateRow(AdminQuestionBankRequest req, int rowNumber) {
        List<FieldError> errors = new ArrayList<>();
        if (req == null) {
            errors.add(new FieldError(null, "Dòng dữ liệu trống."));
            return new ValidatedRow(rowNumber, errors, null, null, null, null, null, null,
                    null, null, null, null, null, null);
        }

        // position (bắt buộc): một hoặc nhiều vị trí, phân tách bằng dấu phẩy
        String targetPositions = null;
        String rawPositions = trimToNull(req.getTargetPositions());
        if (rawPositions == null) {
            errors.add(new FieldError("position", "Bắt buộc nhập (VD: BACKEND_DEVELOPER)."));
        } else {
            List<String> positions = Arrays.stream(rawPositions.split(","))
                    .map(p -> p.trim().toUpperCase(Locale.ROOT))
                    .filter(p -> !p.isEmpty())
                    .distinct()
                    .toList();
            Set<String> validPositions = Arrays.stream(Position.values()).map(Enum::name).collect(Collectors.toSet());
            List<String> invalid = positions.stream().filter(p -> !validPositions.contains(p)).toList();
            if (positions.isEmpty()) {
                errors.add(new FieldError("position", "Bắt buộc nhập (VD: BACKEND_DEVELOPER)."));
            } else if (!invalid.isEmpty()) {
                errors.add(new FieldError("position", "Giá trị không hợp lệ: " + String.join(", ", invalid)
                        + ". Chỉ nhận: " + Arrays.stream(Position.values()).map(Enum::name).collect(Collectors.joining(", ")) + "."));
            } else {
                targetPositions = String.join(",", positions);
                if (targetPositions.length() > MAX_POSITIONS_LENGTH) {
                    errors.add(new FieldError("position", "Vượt quá " + MAX_POSITIONS_LENGTH + " ký tự."));
                }
            }
        }

        // category (bắt buộc)
        String category = trimToNull(req.getCategory());
        if (category == null) {
            errors.add(new FieldError("category", "Bắt buộc nhập (VD: Java Core, C#, JavaScript)."));
        } else if (category.length() > MAX_CATEGORY_LENGTH) {
            errors.add(new FieldError("category", "Vượt quá " + MAX_CATEGORY_LENGTH + " ký tự."));
        }

        // targetLevel (bắt buộc): INTERN | FRESHER
        TargetLevel targetLevel = null;
        String rawTarget = trimToNull(req.getTargetLevel());
        if (rawTarget == null) {
            errors.add(new FieldError("targetLevel", "Bắt buộc nhập: INTERN hoặc FRESHER."));
        } else {
            targetLevel = TargetLevel.fromStrict(rawTarget);
            if (targetLevel == null) {
                errors.add(new FieldError("targetLevel", "Giá trị '" + rawTarget + "' không hợp lệ. Chỉ nhận INTERN hoặc FRESHER."));
            }
        }

        // difficultyLevel (bắt buộc): BASIC | INTERMEDIATE | ADVANCED (không suy luận từ giá trị khác)
        DifficultyLevel difficultyLevel = null;
        String rawDiff = trimToNull(req.getDifficultyLevel());
        if (rawDiff == null) {
            errors.add(new FieldError("difficultyLevel", "Bắt buộc nhập: BASIC, INTERMEDIATE hoặc ADVANCED."));
        } else {
            difficultyLevel = DifficultyLevel.fromStrict(rawDiff);
            if (difficultyLevel == null) {
                errors.add(new FieldError("difficultyLevel", "Giá trị '" + rawDiff
                        + "' không hợp lệ. Chỉ nhận BASIC, INTERMEDIATE hoặc ADVANCED."));
            }
        }

        // questionType (bắt buộc)
        String questionType = null;
        String rawType = trimToNull(req.getQuestionType());
        if (rawType == null) {
            errors.add(new FieldError("questionType", "Bắt buộc nhập: " + String.join(", ", sorted(VALID_QUESTION_TYPES)) + "."));
        } else if (!VALID_QUESTION_TYPES.contains(rawType.toUpperCase(Locale.ROOT))) {
            errors.add(new FieldError("questionType", "Giá trị '" + rawType + "' không hợp lệ. Chỉ nhận: "
                    + String.join(", ", sorted(VALID_QUESTION_TYPES)) + "."));
        } else {
            questionType = rawType.toUpperCase(Locale.ROOT);
        }

        // module_hint (tùy chọn): nếu nhập phải là một module phỏng vấn hợp lệ
        InterviewModule moduleHint = null;
        String rawModule = trimToNull(req.getModuleHint());
        if (rawModule != null) {
            String key = rawModule.toUpperCase(Locale.ROOT);
            moduleHint = Arrays.stream(InterviewModule.values()).filter(m -> m.name().equals(key)).findFirst().orElse(null);
            if (moduleHint == null) {
                errors.add(new FieldError("module_hint", "Giá trị '" + rawModule + "' không hợp lệ. Chỉ nhận: "
                        + Arrays.stream(InterviewModule.values()).map(Enum::name).collect(Collectors.joining(", ")) + "."));
            }
        }

        // content (bắt buộc)
        String question = trimToNull(req.getQuestion());
        if (question == null) {
            errors.add(new FieldError("content", "Bắt buộc nhập nội dung câu hỏi."));
        }

        String answerDetail = trimToNull(req.getAnswerDetail());
        String tags = trimToNull(req.getTags());
        String source = trimToNull(req.getSource());

        // codeSnippet (tùy chọn): mảng JSON [{"id","language","code"}]; marker {{code:id}} phải khai báo đủ
        String codeExamples = "[]";
        Set<String> codeIds = new HashSet<>();
        String rawCode = trimToNull(req.getCodeExamples());
        if (rawCode != null && !rawCode.equals("[]")) {
            String codeError = validateCodeSnippet(rawCode, codeIds);
            if (codeError != null) {
                errors.add(new FieldError("codeSnippet", codeError));
            } else {
                codeExamples = rawCode;
            }
        }
        List<String> missingMarkers = new ArrayList<>();
        collectMissingMarkers(question, codeIds, missingMarkers);
        collectMissingMarkers(answerDetail, codeIds, missingMarkers);
        if (!missingMarkers.isEmpty() && errors.stream().noneMatch(e -> "codeSnippet".equals(e.getColumn()))) {
            errors.add(new FieldError("codeSnippet", "Marker " + missingMarkers.stream().distinct()
                    .map(id -> "{{code:" + id + "}}").collect(Collectors.joining(", "))
                    + " xuất hiện trong content/sampleAnswer nhưng chưa khai báo trong codeSnippet."));
        }

        return new ValidatedRow(rowNumber, errors, question, answerDetail, codeExamples, category, tags,
                targetPositions, targetLevel, difficultyLevel, questionType, moduleHint, source,
                duplicateKey(question));
    }

    /** Khóa chống trùng theo nghiệp vụ hiện tại: nội dung câu hỏi đã trim, không phân biệt hoa/thường. */
    static String duplicateKey(String question) {
        return question == null ? null : question.trim().toLowerCase(Locale.ROOT);
    }

    private static String validateCodeSnippet(String rawCode, Set<String> idsOut) {
        JsonNode root;
        try {
            root = JSON.readTree(rawCode);
        } catch (Exception e) {
            return "JSON không hợp lệ. Định dạng đúng: [{\"id\":\"code-1\",\"language\":\"JAVA\",\"code\":\"...\"}].";
        }
        if (root == null || !root.isArray()) {
            return "Phải là mảng JSON: [{\"id\":\"code-1\",\"language\":\"JAVA\",\"code\":\"...\"}].";
        }
        for (int i = 0; i < root.size(); i++) {
            JsonNode item = root.get(i);
            String label = "Phần tử thứ " + (i + 1);
            if (!item.isObject()) {
                return label + " không phải object JSON.";
            }
            JsonNode id = item.get("id");
            if (id == null || !id.isTextual() || id.asText().isBlank()) {
                return label + " thiếu 'id'.";
            }
            JsonNode code = item.get("code");
            if (code == null || !code.isTextual() || code.asText().isBlank()) {
                return "Đoạn code '" + id.asText() + "' đang trống nội dung 'code'.";
            }
            if (!idsOut.add(id.asText().trim())) {
                return "id '" + id.asText() + "' bị lặp lại.";
            }
        }
        return null;
    }

    private static void collectMissingMarkers(String text, Set<String> codeIds, List<String> out) {
        if (text == null) {
            return;
        }
        Matcher m = CODE_MARKER.matcher(text);
        while (m.find()) {
            if (!codeIds.contains(m.group(1))) {
                out.add(m.group(1));
            }
        }
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static List<String> sorted(Set<String> values) {
        return values.stream().sorted().toList();
    }
}
