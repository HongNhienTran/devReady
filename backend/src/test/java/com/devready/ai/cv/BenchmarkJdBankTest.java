package com.devready.ai.cv;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BenchmarkJdBankTest {

    @Test
    @DisplayName("Tự động sinh Benchmark JD chi tiết cho vị trí Backend Java")
    void testGetBenchmarkJd_BackendJava_ReturnsRichJd() {
        String jd = BenchmarkJdBank.getBenchmarkJd("Backend Developer", "Fresher", "Java, Spring Boot, PostgreSQL");
        assertNotNull(jd);
        assertTrue(jd.contains("BACKEND"));
        assertTrue(jd.contains("Spring Boot"));
        assertTrue(jd.contains("PostgreSQL"));
        assertTrue(jd.contains("RESTful API"));
        assertTrue(jd.contains("TỔNG QUAN VAI TRÒ"));
        assertTrue(jd.split("\\s+").length >= 100);
    }

    @Test
    @DisplayName("Tự động sinh Benchmark JD chi tiết cho vị trí Frontend React")
    void testGetBenchmarkJd_FrontendReact_ReturnsRichJd() {
        String jd = BenchmarkJdBank.getBenchmarkJd("Frontend Developer", "Junior", "React, TypeScript, Tailwind CSS");
        assertNotNull(jd);
        assertTrue(jd.contains("FRONTEND"));
        assertTrue(jd.contains("React"));
        assertTrue(jd.contains("TypeScript"));
        assertTrue(jd.contains("Tailwind CSS"));
        assertTrue(jd.split("\\s+").length >= 100);
    }

    @Test
    @DisplayName("Tự động sinh Benchmark JD chi tiết cho vị trí AI / Data / Python")
    void testGetBenchmarkJd_DataAi_ReturnsRichJd() {
        String jd = BenchmarkJdBank.getBenchmarkJd("AI Engineer", "Fresher", "Python, PyTorch, Pandas");
        assertNotNull(jd);
        assertTrue(jd.contains("PYTHON") || jd.contains("AI"));
        assertTrue(jd.contains("PyTorch") || jd.contains("Pandas"));
        assertTrue(jd.split("\\s+").length >= 100);
    }

    @Test
    @DisplayName("Tự động fallback an toàn khi vị trí và cấp bậc là null")
    void testGetBenchmarkJd_NullParameters_ReturnsDefaultJd() {
        String jd = BenchmarkJdBank.getBenchmarkJd(null, null, null);
        assertNotNull(jd);
        assertFalse(jd.isBlank());
        assertTrue(jd.contains("Software Engineer") || jd.contains("FRESHER"));
    }
}
