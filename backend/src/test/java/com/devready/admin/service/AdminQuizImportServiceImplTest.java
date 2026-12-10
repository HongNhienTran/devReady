package com.devready.admin.service;

import com.devready.admin.dto.response.FlashcardImportResponse.ValidationError;
import com.devready.admin.dto.response.QuizImportResponse;
import com.devready.admin.service.impl.AdminQuizImportServiceImpl;
import com.devready.common.enums.Position;
import com.devready.common.exception.QuizImportValidationException;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminQuizImportServiceImplTest {

    private static final String[] HEADERS = {
            "Tên bộ câu hỏi", "Chủ đề", "Cấp độ", "Vị trí mục tiêu", "Thời gian (phút)", "Tổng số câu hỏi",
            "Trạng thái", "Điểm đạt", "Nội dung câu hỏi", "Đoạn mã", "Câu trả lời ngắn", "Tài liệu tham khảo",
            "Thứ tự câu hỏi", "Nội dung đáp án", "Là đáp án đúng", "Thứ tự đáp án", "Giải thích đáp án"};

    @Mock
    private QuizRepository quizRepository;
    @Mock
    private QuizQuestionRepository quizQuestionRepository;
    @Mock
    private QuizOptionRepository quizOptionRepository;
    @InjectMocks
    private AdminQuizImportServiceImpl service;

    /** Một dòng = một đáp án, giống kết quả câu SQL export. */
    private static String[] row(String title, String qContent, String qOrder, String option, String correct,
                                String optOrder) {
        return new String[]{title, "Java", "junior", "backend developer", "20", "99", "TRUE", "80",
                qContent, "", "Tóm tắt", "https://docs", qOrder, option, correct, optOrder, "Vì sao"};
    }

    @Test
    void importsFlatRowsGroupedIntoQuizQuestionsAndOptions() throws Exception {
        when(quizRepository.existsByTitleIgnoreCase(any())).thenReturn(false);
        AtomicLong ids = new AtomicLong(100);
        when(quizRepository.save(any(Quiz.class))).thenAnswer(inv -> {
            Quiz q = inv.getArgument(0);
            q.setId(ids.incrementAndGet());
            return q;
        });
        when(quizQuestionRepository.saveAll(anyList())).thenAnswer(inv -> {
            List<QuizQuestion> list = inv.getArgument(0);
            list.forEach(q -> q.setId(ids.incrementAndGet()));
            return list;
        });

        QuizImportResponse result = service.importQuizzes(workbook(
                // Câu 2 đứng trước câu 1 trong file, đáp án cũng đảo thứ tự.
                row("Java Core", "JVM là gì?", "2", "Máy ảo", "TRUE", "2"),
                row("Java Core", "JVM là gì?", "2", "Trình biên dịch", "FALSE", "1"),
                row("Java Core", "JDK là gì?", "1", "Bộ công cụ", "1", "1"),
                row("Java Core", "JDK là gì?", "1", "Thư viện", "0", "2"),
                row("Spring", "Bean là gì?", "1", "Object do container quản lý", "TRUE", "1"),
                row("Spring", "Bean là gì?", "1", "Một lớp tiện ích", "FALSE", "2")));

        assertEquals(2, result.getQuizzesCreated());
        assertEquals(3, result.getQuestionsCreated());
        assertEquals(6, result.getOptionsCreated());

        ArgumentCaptor<Quiz> quizCaptor = ArgumentCaptor.forClass(Quiz.class);
        verify(quizRepository, times(2)).save(quizCaptor.capture());
        Quiz javaCore = quizCaptor.getAllValues().get(0);
        assertEquals("Java Core", javaCore.getTitle());
        assertEquals("JUNIOR", javaCore.getLevel());
        assertEquals(Position.BACKEND_DEVELOPER, javaCore.getTargetPosition());
        assertEquals(20, javaCore.getDurationMinutes());
        assertEquals(80, javaCore.getPassingScore());
        assertEquals(2, javaCore.getTotalQuestions()); // tự đếm, bỏ qua giá trị 99 trong file

        ArgumentCaptor<List<QuizQuestion>> qCaptor = ArgumentCaptor.forClass(List.class);
        verify(quizQuestionRepository, times(2)).saveAll(qCaptor.capture());
        List<QuizQuestion> javaQuestions = qCaptor.getAllValues().get(0);
        assertEquals(List.of("JDK là gì?", "JVM là gì?"), javaQuestions.stream().map(QuizQuestion::getContent).toList());
        assertEquals(List.of(1, 2), javaQuestions.stream().map(QuizQuestion::getOrderIndex).toList());
        assertEquals("Tóm tắt", javaQuestions.get(0).getShortAnswer());

        ArgumentCaptor<List<QuizOption>> oCaptor = ArgumentCaptor.forClass(List.class);
        verify(quizOptionRepository, times(2)).saveAll(oCaptor.capture());
        List<QuizOption> jvmOptions = oCaptor.getAllValues().get(0).stream()
                .filter(o -> o.getQuestionId().equals(javaQuestions.get(1).getId())).toList();
        assertEquals(List.of("Trình biên dịch", "Máy ảo"), jvmOptions.stream().map(QuizOption::getContent).toList());
        assertEquals(List.of(false, true), jvmOptions.stream().map(QuizOption::getIsCorrect).toList());
        assertEquals("Vì sao", jvmOptions.get(0).getExplanation());
    }

    @Test
    void rejectsWholeFileWhenAQuestionHasNoCorrectAnswer() throws Exception {
        when(quizRepository.existsByTitleIgnoreCase(any())).thenReturn(false);

        QuizImportValidationException ex = assertThrows(QuizImportValidationException.class,
                () -> service.importQuizzes(workbook(
                        row("Java Core", "JVM là gì?", "1", "Máy ảo", "FALSE", "1"),
                        row("Java Core", "JVM là gì?", "1", "Trình biên dịch", "FALSE", "2"))));

        assertTrue(ex.getErrors().stream().anyMatch(e -> e.getColumn().equals("Là đáp án đúng")));
        verify(quizRepository, never()).save(any());
        verify(quizQuestionRepository, never()).saveAll(any());
    }

    @Test
    void rejectsExistingTitleInvalidValuesAndQuestionWithoutOptions() throws Exception {
        when(quizRepository.existsByTitleIgnoreCase("Java Core")).thenReturn(true);
        String[] badPosition = row("Java Core", "JVM là gì?", "1", "Máy ảo", "TRUE", "1");
        badPosition[3] = "TESTER";
        String[] badOrder = row("Java Core", "JVM là gì?", "1", "Trình biên dịch", "có lẽ", "abc");
        String[] noOption = row("Java Core", "GC là gì?", "2", "", "", "");
        noOption[16] = "";

        QuizImportValidationException ex = assertThrows(QuizImportValidationException.class,
                () -> service.importQuizzes(workbook(badPosition, badOrder, noOption)));

        List<String> columns = ex.getErrors().stream().map(ValidationError::getColumn).toList();
        assertTrue(columns.contains("Tên bộ câu hỏi"), columns.toString());
        assertTrue(columns.contains("Vị trí mục tiêu"), columns.toString());
        assertTrue(columns.contains("Thứ tự đáp án"), columns.toString());
        assertTrue(columns.contains("Là đáp án đúng"), columns.toString());
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.getRow() == 4 && e.getMessage().contains("ít nhất 2 đáp án")),
                ex.getErrors().stream().map(ValidationError::getMessage).toList().toString());
        verify(quizRepository, never()).save(any());
    }

    @Test
    void totalQuestionsColumnIsOptionalAndComputedFromDistinctQuestions() throws Exception {
        when(quizRepository.existsByTitleIgnoreCase(any())).thenReturn(false);
        when(quizRepository.save(any(Quiz.class))).thenAnswer(inv -> inv.getArgument(0));
        when(quizQuestionRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));

        // Bỏ cột "Tổng số câu hỏi" giống file mẫu tải từ trang admin.
        String[] headers = java.util.Arrays.stream(HEADERS).filter(h -> !h.equals("Tổng số câu hỏi"))
                .toArray(String[]::new);
        String[][] data = java.util.stream.Stream.of(
                        row("Java Core", "Câu 1", "1", "A", "TRUE", "1"),
                        row("Java Core", "Câu 1", "1", "B", "FALSE", "2"),
                        row("Java Core", "Câu 2", "2", "A", "FALSE", "1"),
                        row("Java Core", "Câu 2", "2", "B", "TRUE", "2"),
                        row("java core", "Câu 3", "3", "A", "TRUE", "1"),
                        row("java core", "Câu 3", "3", "B", "FALSE", "2"))
                .map(r -> java.util.stream.IntStream.range(0, r.length).filter(i -> i != 5)
                        .mapToObj(i -> r[i]).toArray(String[]::new))
                .toArray(String[][]::new);

        QuizImportResponse result = service.importQuizzes(workbook(headers, data));

        assertEquals(1, result.getQuizzesCreated());
        ArgumentCaptor<Quiz> quizCaptor = ArgumentCaptor.forClass(Quiz.class);
        verify(quizRepository).save(quizCaptor.capture());
        assertEquals(3, quizCaptor.getValue().getTotalQuestions());
    }

    @Test
    void rejectsMissingHeader() throws Exception {
        String[] headers = HEADERS.clone();
        headers[13] = "Đáp án";
        QuizImportValidationException ex = assertThrows(QuizImportValidationException.class,
                () -> service.importQuizzes(workbook(headers, new String[][]{row("A", "B", "1", "C", "TRUE", "1")})));
        assertEquals("Nội dung đáp án", ex.getErrors().get(0).getColumn());
    }

    private MockMultipartFile workbook(String[]... data) throws Exception {
        return workbook(HEADERS, data);
    }

    private MockMultipartFile workbook(String[] headers, String[][] data) throws Exception {
        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            var sheet = wb.createSheet("Quizzes");
            var header = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) header.createCell(i).setCellValue(headers[i]);
            for (int r = 0; r < data.length; r++) {
                var row = sheet.createRow(r + 1);
                for (int c = 0; c < data[r].length; c++) row.createCell(c).setCellValue(data[r][c]);
            }
            wb.write(out);
            return new MockMultipartFile("file", "quizzes.xlsx",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", out.toByteArray());
        }
    }
}
