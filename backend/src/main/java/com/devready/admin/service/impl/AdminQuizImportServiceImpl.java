package com.devready.admin.service.impl;

import com.devready.admin.dto.response.FlashcardImportResponse.ValidationError;
import com.devready.admin.dto.response.QuizImportResponse;
import com.devready.admin.service.AdminQuizImportService;
import com.devready.common.enums.Position;
import com.devready.common.exception.QuizImportValidationException;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.*;

/**
 * Import quiz từ Excel theo đúng định dạng xuất ra từ câu SQL
 * quizzes JOIN quiz_questions LEFT JOIN quiz_options: mỗi dòng là một đáp án,
 * thông tin bộ quiz và câu hỏi lặp lại trên các dòng.
 *
 * Gom nhóm: bộ quiz theo "Tên bộ câu hỏi" (không phân biệt hoa thường),
 * câu hỏi theo cặp ("Thứ tự câu hỏi", "Nội dung câu hỏi") trong cùng bộ.
 * Cột "Tổng số câu hỏi" (có trong file export từ DB) không bắt buộc và bị bỏ qua:
 * total_questions luôn bằng số câu hỏi khác nhau của bộ cùng tên trong file.
 */
@Service
@RequiredArgsConstructor
public class AdminQuizImportServiceImpl implements AdminQuizImportService {

    static final String COL_TITLE = "Tên bộ câu hỏi";
    static final String COL_TOPIC = "Chủ đề";
    static final String COL_LEVEL = "Cấp độ";
    static final String COL_POSITION = "Vị trí mục tiêu";
    static final String COL_DURATION = "Thời gian (phút)";
    static final String COL_ACTIVE = "Trạng thái";
    static final String COL_PASSING = "Điểm đạt";
    static final String COL_Q_CONTENT = "Nội dung câu hỏi";
    static final String COL_Q_CODE = "Đoạn mã";
    static final String COL_Q_SHORT = "Câu trả lời ngắn";
    static final String COL_Q_REFS = "Tài liệu tham khảo";
    static final String COL_Q_ORDER = "Thứ tự câu hỏi";
    static final String COL_O_CONTENT = "Nội dung đáp án";
    static final String COL_O_CORRECT = "Là đáp án đúng";
    static final String COL_O_ORDER = "Thứ tự đáp án";
    static final String COL_O_EXPLAIN = "Giải thích đáp án";

    static final List<String> HEADERS = List.of(
            COL_TITLE, COL_TOPIC, COL_LEVEL, COL_POSITION, COL_DURATION, COL_ACTIVE, COL_PASSING,
            COL_Q_CONTENT, COL_Q_CODE, COL_Q_SHORT, COL_Q_REFS, COL_Q_ORDER,
            COL_O_CONTENT, COL_O_CORRECT, COL_O_ORDER, COL_O_EXPLAIN);

    /** Các cột cấp bộ quiz phải giống nhau trên mọi dòng của cùng một bộ. */
    private static final List<String> QUIZ_LEVEL_COLUMNS = List.of(
            COL_TOPIC, COL_LEVEL, COL_POSITION, COL_DURATION, COL_ACTIVE, COL_PASSING);

    private static final Set<String> TRUE_VALUES = Set.of(
            "true", "t", "1", "yes", "y", "x", "có", "co", "đúng", "dung", "active", "hoạt động", "hoat dong");
    private static final Set<String> FALSE_VALUES = Set.of(
            "false", "f", "0", "no", "n", "không", "khong", "sai", "inactive", "ẩn", "an", "tắt", "tat");

    private static final int DEFAULT_DURATION = 15;
    private static final int DEFAULT_PASSING_SCORE = 70;

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizOptionRepository quizOptionRepository;

    @Override
    @Transactional
    public QuizImportResponse importQuizzes(MultipartFile file) {
        List<ValidationError> errors = new ArrayList<>();
        List<RawRow> rows = readRows(file, errors);
        if (!errors.isEmpty())
            throw new QuizImportValidationException(errors);
        if (rows.isEmpty()) {
            errors.add(error(0, "File", "Không tìm thấy dòng dữ liệu nào"));
            throw new QuizImportValidationException(errors);
        }

        List<QuizDraft> drafts = buildDrafts(rows, errors);
        for (QuizDraft draft : drafts)
            validateQuiz(draft, errors);
        if (!errors.isEmpty())
            throw new QuizImportValidationException(errors);

        return persist(drafts);
    }

    // ------------------------------------------------------------------
    // Đọc file
    // ------------------------------------------------------------------

    private List<RawRow> readRows(MultipartFile file, List<ValidationError> errors) {
        if (file == null || file.isEmpty()) {
            errors.add(error(0, "File", "File Excel không được để trống"));
            return List.of();
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        if (!name.endsWith(".xlsx") && !name.endsWith(".xls")) {
            errors.add(error(0, "File", "Chỉ hỗ trợ file Excel có định dạng .xlsx hoặc .xls"));
            return List.of();
        }

        List<RawRow> rows = new ArrayList<>();
        DataFormatter formatter = new DataFormatter();
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getNumberOfSheets() == 0 ? null : workbook.getSheetAt(0);
            if (sheet == null || sheet.getRow(0) == null) {
                errors.add(error(1, "File", "File Excel phải có dòng header"));
                return List.of();
            }

            // Tìm cột theo tên header nên thứ tự cột trong file không quan trọng.
            Row header = sheet.getRow(0);
            Map<String, Integer> columnIndex = new HashMap<>();
            for (int c = 0; c < header.getLastCellNum(); c++) {
                String text = formatter.formatCellValue(header.getCell(c)).trim();
                if (!text.isEmpty())
                    columnIndex.putIfAbsent(text, c);
            }
            for (String h : HEADERS) {
                if (!columnIndex.containsKey(h))
                    errors.add(error(1, h, "Thiếu cột '" + h + "'"));
            }
            if (!errors.isEmpty())
                return List.of();

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null)
                    continue;
                Map<String, String> values = new HashMap<>();
                boolean blank = true;
                for (String h : HEADERS) {
                    String v = formatter.formatCellValue(row.getCell(columnIndex.get(h)));
                    // Giữ nguyên thụt đầu dòng của đoạn mã, các cột khác thì trim.
                    v = COL_Q_CODE.equals(h) ? v.stripTrailing() : v.trim();
                    values.put(h, v);
                    if (!v.isBlank())
                        blank = false;
                }
                if (!blank)
                    rows.add(new RawRow(i + 1, values));
            }
        } catch (Exception ex) {
            errors.add(error(0, "File", "Không thể đọc file Excel: " + ex.getMessage()));
        }
        return rows;
    }

    // ------------------------------------------------------------------
    // Gom nhóm dòng thành quiz -> câu hỏi -> đáp án
    // ------------------------------------------------------------------

    private List<QuizDraft> buildDrafts(List<RawRow> rows, List<ValidationError> errors) {
        Map<String, QuizDraft> quizzes = new LinkedHashMap<>();
        for (RawRow row : rows) {
            String title = row.get(COL_TITLE);
            if (title.isBlank()) {
                errors.add(error(row.number, COL_TITLE, "Tên bộ câu hỏi không được để trống"));
                continue;
            }
            QuizDraft quiz = quizzes.get(title.toLowerCase(Locale.ROOT));
            if (quiz == null) {
                quiz = parseQuiz(row, errors);
                quizzes.put(title.toLowerCase(Locale.ROOT), quiz);
            } else {
                for (String col : QUIZ_LEVEL_COLUMNS) {
                    if (!row.get(col).equalsIgnoreCase(quiz.firstRow.get(col))) {
                        errors.add(error(row.number, col, "Giá trị khác với dòng " + quiz.firstRow.number
                                + " của cùng bộ '" + quiz.title + "'"));
                    }
                }
            }

            String content = row.get(COL_Q_CONTENT);
            if (content.isBlank()) {
                errors.add(error(row.number, COL_Q_CONTENT, "Nội dung câu hỏi không được để trống"));
                continue;
            }
            Integer qOrder = parseInt(row, COL_Q_ORDER, 1, null, errors);
            String questionKey = row.get(COL_Q_ORDER) + "\u0000" + content;
            QuizDraft owner = quiz;
            QuestionDraft question = quiz.questions.computeIfAbsent(questionKey,
                    k -> new QuestionDraft(row.number, owner.questions.size(), qOrder, content,
                            blankToNull(row.get(COL_Q_CODE)), blankToNull(row.get(COL_Q_SHORT)),
                            blankToNull(row.get(COL_Q_REFS))));

            parseOption(row, question, errors);
        }
        return new ArrayList<>(quizzes.values());
    }

    private QuizDraft parseQuiz(RawRow row, List<ValidationError> errors) {
        String title = row.get(COL_TITLE);
        if (title.length() > 255)
            errors.add(error(row.number, COL_TITLE, "Tên bộ câu hỏi không được vượt quá 255 ký tự"));
        String topic = row.get(COL_TOPIC);
        if (topic.length() > 100)
            errors.add(error(row.number, COL_TOPIC, "Chủ đề không được vượt quá 100 ký tự"));
        String level = row.get(COL_LEVEL).toUpperCase(Locale.ROOT);
        if (level.length() > 50)
            errors.add(error(row.number, COL_LEVEL, "Cấp độ không được vượt quá 50 ký tự"));

        Position position = null;
        String rawPosition = row.get(COL_POSITION);
        if (!rawPosition.isBlank()) {
            String normalized = rawPosition.trim().toUpperCase(Locale.ROOT).replaceAll("[\\s-]+", "_");
            try {
                position = Position.valueOf(normalized);
            } catch (IllegalArgumentException ex) {
                errors.add(error(row.number, COL_POSITION, "Vị trí '" + rawPosition + "' không hợp lệ. Giá trị hợp lệ: "
                        + Arrays.toString(Position.values())));
            }
        }

        Integer duration = parseInt(row, COL_DURATION, 1, null, errors);
        Integer passing = parseInt(row, COL_PASSING, 0, 100, errors);
        Boolean active = parseBool(row, COL_ACTIVE, errors);

        return new QuizDraft(row, title, blankToNull(topic), blankToNull(level), position,
                duration != null ? duration : DEFAULT_DURATION,
                passing != null ? passing : DEFAULT_PASSING_SCORE,
                active != null ? active : Boolean.TRUE);
    }

    private void parseOption(RawRow row, QuestionDraft question, List<ValidationError> errors) {
        String content = row.get(COL_O_CONTENT);
        boolean anyOptionField = !content.isBlank() || !row.get(COL_O_CORRECT).isBlank()
                || !row.get(COL_O_ORDER).isBlank() || !row.get(COL_O_EXPLAIN).isBlank();
        if (!anyOptionField)
            return; // dòng của LEFT JOIN không có đáp án
        if (content.isBlank()) {
            errors.add(error(row.number, COL_O_CONTENT, "Nội dung đáp án không được để trống"));
            return;
        }
        Integer order = parseInt(row, COL_O_ORDER, 1, null, errors);
        Boolean correct = parseBool(row, COL_O_CORRECT, errors);
        question.options.add(new OptionDraft(row.number, question.options.size(), order, content,
                Boolean.TRUE.equals(correct), blankToNull(row.get(COL_O_EXPLAIN))));
    }

    // ------------------------------------------------------------------
    // Validate nghiệp vụ
    // ------------------------------------------------------------------

    private void validateQuiz(QuizDraft quiz, List<ValidationError> errors) {
        int firstRow = quiz.firstRow.number;
        if (quizRepository.existsByTitleIgnoreCase(quiz.title))
            errors.add(error(firstRow, COL_TITLE, "Bộ câu hỏi '" + quiz.title + "' đã tồn tại trong hệ thống"));

        Map<Integer, QuestionDraft> byOrder = new HashMap<>();
        for (QuestionDraft q : quiz.questions.values()) {
            if (q.order != null) {
                QuestionDraft other = byOrder.putIfAbsent(q.order, q);
                if (other != null)
                    errors.add(error(q.firstRow, COL_Q_ORDER, "Thứ tự câu hỏi " + q.order
                            + " bị trùng với câu ở dòng " + other.firstRow));
            }

            if (q.options.size() < 2)
                errors.add(error(q.firstRow, COL_O_CONTENT, "Câu hỏi phải có ít nhất 2 đáp án (hiện có "
                        + q.options.size() + ")"));
            long correctCount = q.options.stream().filter(o -> o.correct).count();
            if (!q.options.isEmpty() && correctCount != 1)
                errors.add(error(q.firstRow, COL_O_CORRECT, "Mỗi câu hỏi phải có đúng 1 đáp án đúng (hiện có "
                        + correctCount + ")"));

            Set<Integer> optionOrders = new HashSet<>();
            Set<String> optionContents = new HashSet<>();
            for (OptionDraft o : q.options) {
                if (o.order != null && !optionOrders.add(o.order))
                    errors.add(error(o.row, COL_O_ORDER, "Thứ tự đáp án " + o.order + " bị trùng trong cùng câu hỏi"));
                if (!optionContents.add(o.content.toLowerCase(Locale.ROOT)))
                    errors.add(error(o.row, COL_O_CONTENT, "Nội dung đáp án bị trùng trong cùng câu hỏi"));
            }
        }
    }

    // ------------------------------------------------------------------
    // Lưu
    // ------------------------------------------------------------------

    private QuizImportResponse persist(List<QuizDraft> drafts) {
        int questionCount = 0;
        int optionCount = 0;
        for (QuizDraft draft : drafts) {
            List<QuestionDraft> questions = sorted(new ArrayList<>(draft.questions.values()));
            Quiz quiz = quizRepository.save(Quiz.builder()
                    .title(draft.title).topic(draft.topic).level(draft.level).targetPosition(draft.position)
                    .durationMinutes(draft.duration).passingScore(draft.passingScore).isActive(draft.active)
                    .totalQuestions(questions.size())
                    .build());

            // Đánh lại thứ tự 1..n theo thứ tự trong file để không bị hở số.
            List<QuizQuestion> entities = new ArrayList<>();
            for (int i = 0; i < questions.size(); i++) {
                QuestionDraft q = questions.get(i);
                entities.add(QuizQuestion.builder()
                        .quizId(quiz.getId()).content(q.content).codeSnippet(q.codeSnippet)
                        .answerSummary(q.shortAnswer).referencesUrl(q.referencesUrl).orderIndex(i + 1)
                        .build());
            }
            List<QuizQuestion> saved = quizQuestionRepository.saveAll(entities);

            List<QuizOption> options = new ArrayList<>();
            for (int i = 0; i < questions.size(); i++) {
                List<OptionDraft> opts = sortedOptions(questions.get(i).options);
                Long questionId = saved.get(i).getId();
                for (int j = 0; j < opts.size(); j++) {
                    OptionDraft o = opts.get(j);
                    options.add(new QuizOption(null, questionId, o.content, o.correct, j + 1, o.explanation));
                }
            }
            quizOptionRepository.saveAll(options);
            questionCount += saved.size();
            optionCount += options.size();
        }
        return QuizImportResponse.builder()
                .quizzesCreated(drafts.size()).questionsCreated(questionCount).optionsCreated(optionCount)
                .build();
    }

    /** Có thứ tự thì xếp theo thứ tự, không có thì xếp sau và giữ thứ tự xuất hiện trong file. */
    private static List<QuestionDraft> sorted(List<QuestionDraft> list) {
        list.sort(Comparator.comparing((QuestionDraft q) -> q.order, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparingInt(q -> q.appearance));
        return list;
    }

    private static List<OptionDraft> sortedOptions(List<OptionDraft> list) {
        List<OptionDraft> copy = new ArrayList<>(list);
        copy.sort(Comparator.comparing((OptionDraft o) -> o.order, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparingInt(o -> o.appearance));
        return copy;
    }

    // ------------------------------------------------------------------
    // Parse giá trị ô
    // ------------------------------------------------------------------

    private Integer parseInt(RawRow row, String column, int min, Integer max, List<ValidationError> errors) {
        String raw = row.get(column);
        if (raw.isBlank())
            return null;
        int value;
        try {
            value = new BigDecimal(raw.replace(",", ".")).intValueExact();
        } catch (ArithmeticException | NumberFormatException ex) {
            errors.add(error(row.number, column, "'" + raw + "' không phải số nguyên"));
            return null;
        }
        if (value < min || (max != null && value > max)) {
            errors.add(error(row.number, column, max == null
                    ? "Giá trị phải lớn hơn hoặc bằng " + min
                    : "Giá trị phải nằm trong khoảng " + min + " đến " + max));
            return null;
        }
        return value;
    }

    private Boolean parseBool(RawRow row, String column, List<ValidationError> errors) {
        String raw = row.get(column);
        if (raw.isBlank())
            return null;
        String v = raw.toLowerCase(Locale.ROOT);
        if (TRUE_VALUES.contains(v))
            return true;
        if (FALSE_VALUES.contains(v))
            return false;
        errors.add(error(row.number, column, "'" + raw + "' không phải giá trị đúng/sai (dùng TRUE hoặc FALSE)"));
        return null;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s;
    }

    private static ValidationError error(int row, String column, String message) {
        return ValidationError.builder().row(row).column(column).message(message).build();
    }

    // ------------------------------------------------------------------
    // Kiểu dữ liệu trung gian
    // ------------------------------------------------------------------

    private record RawRow(int number, Map<String, String> values) {
        String get(String column) {
            return values.getOrDefault(column, "");
        }
    }

    private static final class QuizDraft {
        final RawRow firstRow;
        final String title;
        final String topic;
        final String level;
        final Position position;
        final int duration;
        final int passingScore;
        final boolean active;
        final Map<String, QuestionDraft> questions = new LinkedHashMap<>();

        QuizDraft(RawRow firstRow, String title, String topic, String level, Position position,
                  int duration, int passingScore, boolean active) {
            this.firstRow = firstRow;
            this.title = title;
            this.topic = topic;
            this.level = level;
            this.position = position;
            this.duration = duration;
            this.passingScore = passingScore;
            this.active = active;
        }
    }

    private static final class QuestionDraft {
        final int firstRow;
        final int appearance;
        final Integer order;
        final String content;
        final String codeSnippet;
        final String shortAnswer;
        final String referencesUrl;
        final List<OptionDraft> options = new ArrayList<>();

        QuestionDraft(int firstRow, int appearance, Integer order, String content, String codeSnippet,
                      String shortAnswer, String referencesUrl) {
            this.firstRow = firstRow;
            this.appearance = appearance;
            this.order = order;
            this.content = content;
            this.codeSnippet = codeSnippet;
            this.shortAnswer = shortAnswer;
            this.referencesUrl = referencesUrl;
        }
    }

    private record OptionDraft(int row, int appearance, Integer order, String content, boolean correct,
                               String explanation) {
    }
}
