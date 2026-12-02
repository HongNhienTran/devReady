package com.devready.interview.service;

import com.devready.common.enums.InterviewModule;
import com.devready.interview.dto.response.InterviewStarRewriteResponse;
import com.devready.interview.enums.QuestionType;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Quy tắc cho tính năng AI gợi ý viết lại câu trả lời:
 * khi nào dùng STAR, và không để AI thêm số liệu ứng viên không cung cấp.
 */
public final class StarRewritePolicy {

    /** Câu hỏi yêu cầu ứng viên kể lại việc đã thực sự trải qua (khác với tình huống giả định). */
    private static final Pattern EXPERIENCE_CUE = Pattern.compile(
            "(?:kể|chia sẻ)(?: lại)?(?: cho (?:mình|tôi|chúng tôi) (?:nghe )?)?(?: về)?(?: một| 1)? "
                    + "(?:tình huống|lần|trải nghiệm|kinh nghiệm|dự án|đồ án|khó khăn|thử thách)"
                    + "|(?:bạn|em) đã từng (?:gặp|xử lý|giải quyết|tham gia|đối mặt|phối hợp|trải qua)"
                    + "|tell me about a time");

    /** Câu chuyển tiếp mà giao diện tự gửi khi ứng viên bấm "Bỏ qua". */
    private static final String SKIP_SENTENCE = "tôi xin phép chuyển sang câu hỏi tiếp theo";

    private static final int MIN_ANSWER_WORDS = 8;

    /** Số đứng độc lập: bỏ qua chữ số nằm trong tên công nghệ như OAuth2, S3. */
    private static final Pattern NUMBER = Pattern.compile("(?<![\\p{L}\\d.,])\\d+(?:[.,]\\d+)*");

    private static final Pattern LIST_MARKER = Pattern.compile("^\\s*(?:\\d+[.)]|[-*•])\\s+");

    private StarRewritePolicy() {
    }

    public static boolean isStarApplicable(QuestionType type, String module, String content) {
        if (type == QuestionType.WARM_UP || type == QuestionType.GREETING || type == QuestionType.WRAP_UP) {
            return false;
        }
        if (type == QuestionType.BEHAVIORAL || InterviewModule.PROJECT_EXPERIENCE.name().equalsIgnoreCase(module)) {
            return true;
        }
        return content != null && EXPERIENCE_CUE.matcher(content.toLowerCase()).find();
    }

    public static boolean hasUsableAnswer(String answer) {
        if (answer == null || answer.isBlank()) {
            return false;
        }
        String normalized = answer.trim().toLowerCase();
        if (normalized.startsWith(SKIP_SENTENCE)) {
            return false;
        }
        return normalized.split("\\s+").length >= MIN_ANSWER_WORDS;
    }

    public static String systemPrompt(boolean starApplicable) {
        String fidelity = """
                Quy tắc bắt buộc về tính trung thực:
                - Chỉ dùng trải nghiệm, hành động, công nghệ và kết quả có trong câu trả lời gốc của ứng viên.
                - KHÔNG bịa thêm thành tích, vai trò, dự án, công cụ hay số liệu. Không ước lượng số liệu để câu trả lời ấn tượng hơn.
                - Thiếu thông tin thì không tự điền; ghi điều ứng viên nên bổ sung vào missingDetails.
                Viết bằng tiếng Việt, giữ thuật ngữ kỹ thuật tiếng Anh.
                """;
        if (starApplicable) {
            return """
                    Bạn là chuyên gia huấn luyện phỏng vấn IT. Đây là câu hỏi hành vi / kinh nghiệm thực tế.
                    Hãy sắp xếp lại câu trả lời của ứng viên theo STAR:
                    - situation và task: ngắn gọn, mỗi phần 1-2 câu.
                    - action: phần quan trọng nhất và chi tiết nhất, chiếm khoảng một nửa improvedAnswer. Làm rõ ứng viên đã tự làm gì, theo thứ tự nào, vì sao chọn cách đó, nhưng chỉ trong phạm vi họ đã kể. Nếu có từ 2 bước hành động trở lên, trình bày mỗi bước trên một dòng riêng đánh số "1. ", "2. ", "3. ".
                    - result: chỉ nêu số liệu nếu ứng viên thực sự cung cấp (giữ nguyên con số). Không có số liệu thì mô tả kết quả định tính họ đã nói. Không nói gì về kết quả thì để chuỗi rỗng.
                    - Phần nào ứng viên không đề cập thì để chuỗi rỗng.
                    """ + fidelity
                    + "Trả về JSON: improvedAnswer, situation, task, action, result, keyImprovements (list string), missingDetails (list string).";
        }
        return """
                Bạn là chuyên gia huấn luyện phỏng vấn IT. Câu hỏi này KHÔNG phải câu hỏi hành vi, tuyệt đối không ép câu trả lời vào cấu trúc STAR.
                Hãy viết lại câu trả lời theo cách tự nhiên, phù hợp loại câu hỏi (kỹ thuật: bản chất, cơ chế, ví dụ; tình huống giả định: các bước xử lý; giới thiệu bản thân: mạch lạc, đúng trọng tâm).
                """ + fidelity
                + "Trả về JSON: improvedAnswer, keyImprovements (list string), missingDetails (list string).";
    }

    /** Áp quy tắc lên kết quả AI, không phụ thuộc việc model có làm đúng prompt hay không. */
    public static InterviewStarRewriteResponse enforce(
            InterviewStarRewriteResponse res, boolean starApplicable, String question, String answer) {
        res.setFallback(false);
        res.setInsufficientAnswer(false);
        res.setStarApplicable(starApplicable);
        res.setRemovedUnverifiedNumbers(false);
        if (!starApplicable) {
            res.setSituation(null);
            res.setTask(null);
            res.setAction(null);
            res.setResult(null);
            return res;
        }
        Set<String> allowed = numbersIn(question + "\n" + answer);
        res.setImprovedAnswer(stripUnverified(res.getImprovedAnswer(), allowed, res));
        res.setSituation(stripUnverified(res.getSituation(), allowed, res));
        res.setTask(stripUnverified(res.getTask(), allowed, res));
        res.setAction(stripUnverified(res.getAction(), allowed, res));
        res.setResult(stripUnverified(res.getResult(), allowed, res));
        return res;
    }

    /** Phản hồi khi chưa có đủ nội dung để viết lại: không gọi AI vì AI sẽ phải tự bịa. */
    public static InterviewStarRewriteResponse insufficientAnswer(boolean starApplicable) {
        return InterviewStarRewriteResponse.builder()
                .starApplicable(starApplicable)
                .insufficientAnswer(true)
                .keyImprovements(guidance(starApplicable))
                .build();
    }

    /** Gợi ý mặc định khi không gọi được AI. Không trả đáp án mẫu như thể là trải nghiệm của ứng viên. */
    public static InterviewStarRewriteResponse systemFallback(boolean starApplicable) {
        InterviewStarRewriteResponse.InterviewStarRewriteResponseBuilder builder = InterviewStarRewriteResponse.builder()
                .starApplicable(starApplicable)
                .fallback(true)
                .keyImprovements(guidance(starApplicable));
        if (starApplicable) {
            builder.situation("Nêu ngắn gọn bối cảnh dự án hoặc sự cố bạn thực sự gặp.")
                    .task("Làm rõ trách nhiệm của riêng bạn và mục tiêu cần đạt.")
                    .action("Phần trọng tâm: kể từng bước bạn đã làm, công cụ đã dùng và lý do chọn cách đó.")
                    .result("Nêu kết quả thật. Chỉ đưa số liệu nếu bạn đã đo được; nếu không, mô tả thay đổi bạn quan sát thấy.");
        }
        return builder.build();
    }

    private static List<String> guidance(boolean starApplicable) {
        if (starApplicable) {
            return List.of(
                    "Dành phần lớn thời lượng cho Action: việc chính bạn đã làm và lý do",
                    "Chỉ kể trải nghiệm và số liệu có thật");
        }
        return List.of(
                "Trả lời thẳng vào câu hỏi trước, sau đó giải thích cơ chế hoặc cách làm",
                "Thêm ví dụ bạn thực sự đã gặp nếu có");
    }

    private static Set<String> numbersIn(String text) {
        Set<String> numbers = new HashSet<>();
        Matcher matcher = NUMBER.matcher(text);
        while (matcher.find()) {
            numbers.add(normalizeNumber(matcher.group()));
        }
        return numbers;
    }

    private static String normalizeNumber(String raw) {
        if (raw.matches("\\d{1,3}(?:[.,]\\d{3})+")) {
            return raw.replaceAll("[.,]", "");
        }
        return raw.replace(',', '.');
    }

    /** Loại các câu chứa con số không xuất hiện trong câu hỏi hoặc câu trả lời gốc. */
    private static String stripUnverified(String text, Set<String> allowed, InterviewStarRewriteResponse res) {
        if (text == null || text.isBlank()) {
            return text;
        }
        List<String> lines = new ArrayList<>();
        for (String line : text.split("\\R", -1)) {
            Matcher marker = LIST_MARKER.matcher(line);
            String prefix = marker.find() ? marker.group() : "";
            String body = line.substring(prefix.length());
            List<String> kept = new ArrayList<>();
            for (String sentence : body.split("(?<=[.!?;])\\s+")) {
                if (allowed.containsAll(numbersIn(sentence))) {
                    kept.add(sentence);
                } else {
                    res.setRemovedUnverifiedNumbers(true);
                }
            }
            String joined = String.join(" ", kept);
            if (!joined.isBlank() || body.isBlank()) {
                lines.add(prefix + joined);
            }
        }
        return String.join("\n", lines).trim();
    }
}
