package com.devready.interview;

import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.impl.InterviewQuestionBankServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.when;

/** Phân loại câu hỏi ngân hàng theo module (L7). */
@ExtendWith(MockitoExtension.class)
class QuestionModuleClassificationTest {

    @Mock
    private InterviewQuestionBankRepository repository;

    private InterviewQuestionBankServiceImpl service() {
        return new InterviewQuestionBankServiceImpl(repository, new ObjectMapper());
    }

    private static InterviewQuestionBank question(String text, String category, String tags, String type) {
        return InterviewQuestionBank.builder().id(UUID.randomUUID()).question(text).category(category).tags(tags)
                .questionType(type).targetLevel(TargetLevel.FRESHER).difficultyLevel(DifficultyLevel.INTERMEDIATE)
                .build();
    }

    private InterviewModule classify(String text, String category, String tags, String type) {
        return service().classifyQuestionModule(question(text, category, tags, type));
    }

    @Test
    @DisplayName("questionType = CODING luôn thuộc module CODING, kể cả khi nội dung khớp module khác")
    void codingTypeWins() {
        assertEquals(InterviewModule.CODING, classify(
                "Hãy trình bày lời giải tối ưu cho bài toán FizzBuzz, phân tích độ phức tạp.",
                "JavaScript", "algorithm", "CODING"));
        assertEquals(InterviewModule.CODING, classify("Làm phẳng mảng lồng rất sâu.", "JavaScript", null, "coding"));
    }

    @ParameterizedTest(name = "{0}")
    @CsvSource(delimiter = '|', value = {
            "Hãy viết hàm `deepClone` cho các kiểu dữ liệu JS.",
            "Hãy cài đặt hàm `flatten(arr, depth)` không dùng `Array.flat()`.",
            "Decorator là gì? Viết decorator đơn giản.",
            "Viết decorator có tham số (vd @retry(times=3)) thế nào?",
            "Tự viết một context manager thế nào?",
            "Làm thế nào để tự cài đặt hàm `deepClone` một object?",
            "Hàm `debounce` hoạt động ra sao và cách tự cài đặt từ đầu như thế nào?",
            "Làm sao viết hàm `deepFreeze` và tránh lặp vô hạn?",
            "Implement JWT Authentication flow trong NestJS?"
    })
    @DisplayName("Câu yêu cầu viết code thuộc CODING dù type là TECHNICAL")
    void codingTasksAreDetected(String text) {
        assertEquals(InterviewModule.CODING, classify(text, "JavaScript", null, "TECHNICAL"));
    }

    @ParameterizedTest(name = "{0}")
    @CsvSource(delimiter = '|', value = {
            "Từ khóa extends, implements và with trong Dart khác nhau thế nào?",
            "@dataclass mang lại lợi ích gì so với viết class thông thường?",
            "Khi viết hàm `pick(obj, keys)` type-safe, vì sao cần `K extends keyof T`?",
            "RTK Query mang lại lợi ích gì so với việc tự viết `createAsyncThunk` thủ công?",
            "Các phương thức `includes`, `startsWith`, `padStart` giải quyết điều gì?",
            "Lifespan/startup-shutdown trong FastAPI dùng để làm gì?",
            "Promise đại diện cho điều gì trong vòng đời bất đồng bộ?",
            "Toán tử null assertion (!) trong Dart là gì?",
            "Cấu hình `output: 'standalone'` giải quyết vấn đề gì?",
            "Bản latest của React có gì mới?"
    })
    @DisplayName("Chuỗi con trùng từ khóa không làm câu lý thuyết rời FUNDAMENTALS")
    void substringsDoNotMisclassify(String text) {
        assertEquals(InterviewModule.FUNDAMENTALS, classify(text, "JavaScript", null, "TECHNICAL"));
    }

    @Test
    @DisplayName("Tag phụ chứa chữ test không biến câu hỏi thành TESTING; nội dung hoặc category kiểm thử thì có")
    void testingUsesTextAndCategoryOnly() {
        assertEquals(InterviewModule.FUNDAMENTALS,
                classify("Pattern BLoC là gì?", "Flutter", "bloc_test, unit test, generateStaticParams", "TECHNICAL"));
        assertEquals(InterviewModule.TESTING,
                classify("Cách tạo mock và stub trong Go?", "Golang", null, "TECHNICAL"));
        assertEquals(InterviewModule.TESTING, classify("Nên bắt đầu từ đâu?", "Testing", null, "TECHNICAL"));
    }

    @Test
    @DisplayName("Đọc code và làm việc nhóm vẫn được nhận diện")
    void otherModulesStillDetected() {
        assertEquals(InterviewModule.CODE_READING,
                classify("Đoạn code gồm hai Promise sẽ in ra theo thứ tự nào?", "JavaScript", null, "SITUATIONAL"));
        assertEquals(InterviewModule.CODE_READING,
                classify("grid[0][0] = 1 cho kết quả gì? Vì sao?", "Python", null, "SITUATIONAL"));
        assertEquals(InterviewModule.LEARNING_OWNERSHIP,
                classify("Khi bất đồng quan điểm với đồng đội, bạn làm gì?", "Soft skill", null, "TECHNICAL"));
    }

    @Test
    @DisplayName("Câu thay thế: không đưa câu CODING vào chỗ câu thuộc module khác")
    void replacementNeverIntroducesCoding() {
        InterviewQuestionBank coding = question("Hãy viết hàm `deepClone`.", "JavaScript", null, "CODING");
        when(repository.findByPositionLevelDifficultyAndCategory(any(), any(), anyCollection(), any()))
                .thenReturn(List.of(coding));

        assertNull(service().findReplacementQuestion("Frontend Developer", TargetLevel.FRESHER,
                List.of(DifficultyLevel.INTERMEDIATE), InterviewModule.FUNDAMENTALS, "JavaScript", null, Set.of()));
        assertNull(service().findReplacementQuestion("Frontend Developer", TargetLevel.FRESHER,
                DifficultyLevel.INTERMEDIATE, "JavaScript", null, Set.of()));
        assertSame(coding, service().findReplacementQuestion("Frontend Developer", TargetLevel.FRESHER,
                List.of(DifficultyLevel.INTERMEDIATE), InterviewModule.CODING, "JavaScript", null, Set.of()));
    }
}
