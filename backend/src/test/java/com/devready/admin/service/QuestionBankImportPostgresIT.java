package com.devready.admin.service;

import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.service.impl.AdminQuestionBankServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import java.io.File;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử Import Excel trên PostgreSQL thật (bản sao dùng một lần, KHÔNG phải DB phát triển).
 * Chỉ chạy khi truyền: -Dit.pg.url=jdbc:postgresql://localhost:55432/devready_db -Dit.pg.user=... -Dit.pg.password=...
 * -Dit.payload.dir=<thư mục chứa JSON {headers, questions} sinh từ file Excel bằng đúng parser của Admin>.
 * Flyway chạy các migration còn thiếu trên bản sao; mọi thay đổi dữ liệu trong test được rollback.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(AdminQuestionBankServiceImpl.class)
@EnabledIfSystemProperty(named = "it.pg.url", matches = ".+")
class QuestionBankImportPostgresIT {

    @DynamicPropertySource
    static void pgProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getProperty("it.pg.url"));
        registry.add("spring.datasource.username", () -> System.getProperty("it.pg.user", "devready_user"));
        registry.add("spring.datasource.password", () -> System.getProperty("it.pg.password", ""));
        registry.add("spring.datasource.driver-class-name", () -> "org.postgresql.Driver");
        registry.add("spring.jpa.properties.hibernate.dialect", () -> "org.hibernate.dialect.PostgreSQLDialect");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "none");
        registry.add("spring.flyway.enabled", () -> "true");
        registry.add("spring.flyway.baseline-on-migrate", () -> "true");
        registry.add("spring.flyway.locations", () -> "classpath:db/migration");
    }

    @Autowired
    private AdminQuestionBankService service;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private EntityManager entityManager;

    private final ObjectMapper json = new ObjectMapper();

    private AdminQuestionBankBatchImportRequest load(String name) throws Exception {
        File f = new File(System.getProperty("it.payload.dir"), name + ".json");
        return json.readValue(f, AdminQuestionBankBatchImportRequest.class);
    }

    private long bankCount() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM interview_question_bank", Long.class);
    }

    @Test
    @DisplayName("Migration V37–V39 trên bản sao dữ liệu thật: tách target/difficulty đúng mapping, có cột module_hint")
    void migrationsOnClonedData() {
        List<Map<String, Object>> applied = jdbc.queryForList(
                "SELECT version, success FROM flyway_schema_history WHERE version IN ('37','38','39') ORDER BY installed_rank");
        System.out.println("[IT] Flyway: " + applied);
        assertEquals(3, applied.size());
        applied.forEach(r -> assertEquals(Boolean.TRUE, r.get("success")));

        List<Map<String, Object>> dist = jdbc.queryForList(
                "SELECT target_level, difficulty_level, COUNT(*) AS n FROM interview_question_bank GROUP BY 1, 2 ORDER BY 1, 2");
        System.out.println("[IT] Phân bố sau V37: " + dist);
        assertEquals(0L, jdbc.queryForObject(
                "SELECT COUNT(*) FROM interview_question_bank WHERE target_level NOT IN ('INTERN','FRESHER') "
                        + "OR difficulty_level NOT IN ('BASIC','INTERMEDIATE','ADVANCED')", Long.class));
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'interview_question_bank' "
                        + "AND column_name = 'module_hint'", Integer.class));
    }

    @Test
    @DisplayName("Import từ file Excel thật (đã parse): lưu đủ 11 trường, không xóa/ghi đè dữ liệu cũ, kiểm tra bằng SQL")
    void importFixturesAndVerifyInDatabase() throws Exception {
        long before = bankCount();
        long oldUpdatedBefore = jdbc.queryForObject(
                "SELECT COUNT(*) FROM interview_question_bank WHERE question NOT LIKE '[IT-FIXTURE]%' AND question NOT LIKE '%[IT-FIXTURE]'",
                Long.class);

        // Thiếu cột: từ chối cả file
        AdminQuestionBankBatchImportResponse missing = service.importQuestionsBatch(
                load("missing_columns"));
        assertFalse(missing.getHeaderErrors().isEmpty());

        // Dòng hỗn hợp: kiểm tra trước (dry run) không ghi gì
        AdminQuestionBankBatchImportResponse dry = service.validateQuestionsBatch(load("mixed_rows"));
        print("mixed_rows (dry run)", dry);
        assertEquals(before, bankCount(), "Dry run không được ghi CSDL");

        AdminQuestionBankBatchImportResponse mixed = service.importQuestionsBatch(load("mixed_rows"));
        AdminQuestionBankBatchImportResponse reordered = service.importQuestionsBatch(load("full_reordered"));
        long t = System.currentTimeMillis();
        AdminQuestionBankBatchImportResponse many = service.importQuestionsBatch(load("many_rows"));
        System.out.println("[IT] many_rows import (ms): " + (System.currentTimeMillis() - t));
        entityManager.flush();
        print("mixed_rows", mixed);
        print("full_reordered", reordered);
        print("many_rows", many);

        // Import lại cùng file: tất cả bị bỏ qua vì đã tồn tại (chống import trùng)
        AdminQuestionBankBatchImportResponse again = service.importQuestionsBatch(load("full_reordered"));
        entityManager.flush();
        assertEquals(0, again.getImportedCount());
        assertEquals(reordered.getImportedCount(), again.getSkippedCount());

        long inserted = mixed.getImportedCount() + reordered.getImportedCount() + many.getImportedCount();
        assertEquals(before + inserted, bankCount(), "Chỉ thêm mới, không xóa dữ liệu cũ");
        assertEquals(oldUpdatedBefore, jdbc.queryForObject(
                "SELECT COUNT(*) FROM interview_question_bank WHERE question NOT LIKE '[IT-FIXTURE]%' AND question NOT LIKE '%[IT-FIXTURE]'",
                Long.class), "Dữ liệu cũ giữ nguyên");

        // Xác minh bằng SQL: 11 trường & target/difficulty lưu riêng biệt
        Map<String, Object> row = jdbc.queryForMap(
                "SELECT target_positions, category, target_level, difficulty_level, question_type, module_hint, "
                        + "question, answer_detail, tags, code_examples, source FROM interview_question_bank "
                        + "WHERE question LIKE 'Đọc code {{code:c1}}%'");
        System.out.println("[IT] Dòng có code: " + row);
        assertEquals("BACKEND_DEVELOPER", row.get("target_positions"));
        assertEquals("INTERN", row.get("target_level"));
        assertEquals("BASIC", row.get("difficulty_level"));
        assertEquals("FUNDAMENTALS", row.get("module_hint"));
        assertEquals("println, stdout", row.get("tags"));
        assertTrue(String.valueOf(row.get("code_examples")).contains("System.out.println(a);"));

        List<Map<String, Object>> manyDist = jdbc.queryForList(
                "SELECT target_level, difficulty_level, COUNT(*) AS n FROM interview_question_bank "
                        + "WHERE question LIKE '[IT-FIXTURE] Câu hỏi kiểm thử số 1%' AND LENGTH(question) > 36 "
                        + "GROUP BY 1, 2 ORDER BY 1, 2");
        System.out.println("[IT] Phân bố many_rows: " + manyDist);

    }

    @Test
    @DisplayName("File Excel thật của người dùng: dry run rồi import (rollback), đối chiếu bằng SQL")
    void userFileValidateAndImport() throws Exception {
        File payload = new File(System.getProperty("it.payload.dir"), "user_file.json");
        org.junit.jupiter.api.Assumptions.assumeTrue(payload.exists(), "Không có user_file.json");

        long before = bankCount();
        AdminQuestionBankBatchImportResponse dry = service.validateQuestionsBatch(load("user_file"));
        print("user_file (dry run)", dry);
        assertEquals(before, bankCount(), "Dry run không được ghi CSDL");

        // Ghi toàn bộ lỗi theo dòng/cột ra file để báo cáo
        StringBuilder report = new StringBuilder("row\tstatus\tcolumn\tmessage\n");
        dry.getRows().forEach(r -> r.getErrors().forEach(e -> report.append(r.getRowNumber()).append('\t')
                .append(r.getStatus()).append('\t').append(e.getColumn()).append('\t').append(e.getMessage()).append('\n')));
        dry.getRows().stream().filter(r -> "DUPLICATE_IN_DB".equals(r.getStatus()))
                .forEach(r -> report.append(r.getRowNumber()).append("\tDUPLICATE_IN_DB\tcontent\tĐã tồn tại trong CSDL\n"));
        java.nio.file.Files.writeString(new File(System.getProperty("it.payload.dir"), "user_file_report.tsv").toPath(),
                report.toString(), java.nio.charset.StandardCharsets.UTF_8);

        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(load("user_file"));
        entityManager.flush();
        print("user_file (import)", res);
        assertEquals(dry.getValidCount(), res.getImportedCount());
        assertEquals(before + res.getImportedCount(), bankCount());

        String sqlBase = "SELECT %s FROM interview_question_bank WHERE external_id LIKE 'devready-xl-%%' "
                + "AND created_at >= NOW() - INTERVAL '1 hour'";
        System.out.println("[IT] user_file theo targetLevel/difficultyLevel: " + jdbc.queryForList(
                String.format(sqlBase, "target_level, difficulty_level, COUNT(*) n") + " GROUP BY 1, 2 ORDER BY 1, 2"));
        System.out.println("[IT] user_file theo questionType/module_hint: " + jdbc.queryForList(
                String.format(sqlBase, "question_type, module_hint, COUNT(*) n") + " GROUP BY 1, 2 ORDER BY 1, 2"));
        System.out.println("[IT] user_file theo position: " + jdbc.queryForList(
                String.format(sqlBase, "target_positions, COUNT(*) n") + " GROUP BY 1 ORDER BY 1"));
        System.out.println("[IT] user_file có code / có keywords / có source / có sampleAnswer: " + jdbc.queryForList(
                String.format(sqlBase, "SUM(CASE WHEN code_examples <> '[]' THEN 1 ELSE 0 END) code, "
                        + "COUNT(tags) kw, COUNT(source) src, COUNT(answer_detail) ans, COUNT(*) total")));
    }

    private static void print(String name, AdminQuestionBankBatchImportResponse r) {
        System.out.printf("[IT] %s: header=%s total=%d valid=%d dupDb=%d invalid=%d imported=%d updated=%d skipped=%d failed=%d%n",
                name, r.getHeaderErrors(), r.getTotalReceived(), r.getValidCount(), r.getDuplicateInDbCount(),
                r.getInvalidCount(), r.getImportedCount(), r.getUpdatedCount(), r.getSkippedCount(), r.getFailedCount());
        r.getRows().stream().filter(x -> !x.getErrors().isEmpty()).limit(15).forEach(x ->
                x.getErrors().forEach(e -> System.out.printf("[IT]    dòng %d [%s] %s: %s%n",
                        x.getRowNumber(), x.getStatus(), e.getColumn(), e.getMessage())));
    }
}
