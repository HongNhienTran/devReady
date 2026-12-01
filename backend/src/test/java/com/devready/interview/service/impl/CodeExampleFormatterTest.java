package com.devready.interview.service.impl;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CodeExampleFormatterTest {

    private static final String CODES = """
            [{"id":"code-1","language":"TypeScript","code":"const a = 1\\n  return a"},
             {"id":"code-2","language":"c++","code":"int x;"}]""";
    private static final String BLOCK_1 = "```typescript\nconst a = 1\n  return a\n```";
    private static final String BLOCK_2 = "```c++\nint x;\n```";

    @Test
    @DisplayName("Mã được chèn đúng vị trí marker, giữ xuống dòng và thụt lề")
    void markersAreReplacedInPlace() {
        String result = CodeExampleFormatter.renderAnswer(
                "Mở đầu:\n{{code:code-1}}\n\nSau đó:\n{{code:code-2}}\nKết.", "Câu hỏi?", CODES);

        assertEquals("Mở đầu:\n\n" + BLOCK_1 + "\n\nSau đó:\n\n" + BLOCK_2 + "\n\nKết.", result);
    }

    @Test
    @DisplayName("code_examples rỗng: đáp án không bị nối thêm '[]'")
    void emptyCodeAddsNothing() {
        assertEquals("Đáp án.", CodeExampleFormatter.renderAnswer("Đáp án.", "Câu hỏi?", "[]"));
        assertEquals("Đáp án.", CodeExampleFormatter.renderAnswer("Đáp án.", "Câu hỏi?", null));
    }

    @Test
    @DisplayName("Mã không có marker được nối cuối đáp án; mã thuộc câu hỏi thì không lặp lại trong đáp án")
    void unreferencedCodeIsAppendedOnce() {
        String result = CodeExampleFormatter.renderAnswer("Đáp án.", "Đoạn này in gì?\n{{code:code-1}}", CODES);

        assertTrue(result.startsWith("Đáp án."));
        assertTrue(result.contains(BLOCK_2));
        assertFalse(result.contains(BLOCK_1));
        assertEquals("Đoạn này in gì?\n\n" + BLOCK_1,
                CodeExampleFormatter.renderQuestion("Đoạn này in gì?\n{{code:code-1}}", CODES));
    }

    @Test
    @DisplayName("Marker không có mã bị loại bỏ")
    void unknownMarkerIsRemoved() {
        assertEquals("A\n\nB", CodeExampleFormatter.renderAnswer("A\n{{code:code-9}}\nB", null, "[]"));
    }

    @Test
    @DisplayName("Phiên cũ: chuỗi JSON nối sau 'Ví dụ code:' được chuyển thành khối mã tại marker")
    void legacySampleAnswerIsRendered() {
        String stored = "Dùng:\n{{code:code-1}}\n\nVí dụ code:\n" + CODES;

        String result = CodeExampleFormatter.renderStoredAnswer(stored, null);

        assertTrue(result.startsWith("Dùng:\n\n" + BLOCK_1), result);
        assertTrue(result.contains(BLOCK_2));
        assertFalse(result.contains("\"language\""));
        assertEquals("Đáp án.", CodeExampleFormatter.renderStoredAnswer("Đáp án.\n\nVí dụ code:\n[]", null));
    }

    @Test
    @DisplayName("Đáp án gợi ý cũ: khối nối cuối được dời về marker, không lặp")
    void legacySuggestedAnswerIsNotDuplicated() {
        String stored = "Dùng:\n{{code:code-1}}\nHết."
                + "\n\n*Ví dụ mã nguồn minh họa (TypeScript):*\n```typescript\nconst a = 1\n  return a\n```";

        assertEquals("Dùng:\n\n" + BLOCK_1 + "\n\nHết.", CodeExampleFormatter.renderStoredAnswer(stored, CODES));
    }

    @Test
    @DisplayName("Mã lưu dạng văn bản thuần vẫn hiển thị")
    void plainTextCodeIsSupported() {
        assertEquals("```\nSELECT 1;\n```", CodeExampleFormatter.renderQuestion("{{code:code-1}}", "SELECT 1;"));
    }

    @Test
    @DisplayName("Giọng đọc bỏ qua khối mã")
    void speechSkipsCode() {
        String spoken = TextToSpeechServiceImpl.stripCodeBlocks("Đoạn sau in gì?\n\n" + BLOCK_1);

        assertFalse(spoken.contains("const a"));
        assertTrue(spoken.startsWith("Đoạn sau in gì?"));
    }
}
