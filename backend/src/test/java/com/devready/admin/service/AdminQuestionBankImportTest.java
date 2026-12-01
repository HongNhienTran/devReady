package com.devready.admin.service;

import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse.FieldError;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse.RowResult;
import com.devready.admin.service.impl.AdminQuestionBankServiceImpl;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminQuestionBankImportTest {

    private static final List<String> HEADERS = List.of(
            "position", "category", "targetLevel", "difficultyLevel", "questionType", "module_hint",
            "content", "sampleAnswer", "expectedKeywords", "codeSnippet", "source");

    @Mock
    private InterviewQuestionBankRepository repository;
    @Mock
    private EntityManager entityManager;

    private AdminQuestionBankServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AdminQuestionBankServiceImpl(repository, entityManager);
        lenient().when(repository.findAllIdAndQuestion()).thenReturn(new ArrayList<>());
    }

    private static AdminQuestionBankRequest validRow(int rowNumber, String content) {
        return AdminQuestionBankRequest.builder()
                .rowNumber(rowNumber)
                .targetPositions("BACKEND_DEVELOPER")
                .category("Java Core")
                .targetLevel("INTERN")
                .difficultyLevel("BASIC")
                .questionType("TECHNICAL")
                .moduleHint("FUNDAMENTALS")
                .question(content)
                .answerDetail("Đáp án mẫu")
                .tags("OOP, class")
                .codeExamples("[]")
                .source("https://docs.oracle.com")
                .build();
    }

    private static AdminQuestionBankBatchImportRequest batch(List<String> headers, AdminQuestionBankRequest... rows) {
        return AdminQuestionBankBatchImportRequest.builder()
                .headers(headers)
                .questions(new ArrayList<>(Arrays.asList(rows)))
                .overwriteDuplicates(false)
                .build();
    }

    private static RowResult row(AdminQuestionBankBatchImportResponse res, int rowNumber) {
        return res.getRows().stream().filter(r -> r.getRowNumber() == rowNumber).findFirst().orElseThrow();
    }

    private static Set<String> errorColumns(RowResult r) {
        Set<String> cols = new HashSet<>();
        for (FieldError e : r.getErrors()) {
            cols.add(e.getColumn());
        }
        return cols;
    }

    @SuppressWarnings("unchecked")
    private List<InterviewQuestionBank> captureSaved() {
        ArgumentCaptor<List<InterviewQuestionBank>> captor = ArgumentCaptor.forClass(List.class);
        verify(repository).saveAll(captor.capture());
        return captor.getValue();
    }

    @Test
    @DisplayName("File đủ 11 cột, thứ tự cột khác: import thành công và map đúng 11 trường, targetLevel/difficultyLevel riêng biệt")
    void import_fullElevenColumns_reorderedHeaders_mapsAllFields() {
        List<String> reordered = new ArrayList<>(HEADERS);
        Collections.reverse(reordered);
        AdminQuestionBankRequest r = validRow(2, "OOP có những tính chất nào?");
        r.setTargetLevel("fresher");
        r.setDifficultyLevel("advanced");
        r.setTargetPositions("backend_developer, FULLSTACK_DEVELOPER");
        r.setCodeExamples("[{\"id\":\"code-1\",\"language\":\"JAVA\",\"code\":\"class A {}\"}]");
        r.setAnswerDetail("Giải thích\n\n{{code:code-1}}");

        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(batch(
                reordered.stream().map(String::toUpperCase).toList(), r));

        assertTrue(res.getHeaderErrors().isEmpty(), "Tiêu đề không phân biệt hoa/thường & thứ tự");
        assertEquals(1, res.getImportedCount());
        assertEquals("IMPORTED", row(res, 2).getStatus());
        InterviewQuestionBank saved = captureSaved().get(0);
        assertEquals("BACKEND_DEVELOPER,FULLSTACK_DEVELOPER", saved.getTargetPositions());
        assertEquals("Java Core", saved.getCategory());
        assertEquals(TargetLevel.FRESHER, saved.getTargetLevel());
        assertEquals(DifficultyLevel.ADVANCED, saved.getDifficultyLevel());
        assertEquals("TECHNICAL", saved.getQuestionType());
        assertEquals(InterviewModule.FUNDAMENTALS, saved.getModuleHint());
        assertEquals("OOP có những tính chất nào?", saved.getQuestion());
        assertEquals("Giải thích\n\n{{code:code-1}}", saved.getAnswerDetail());
        assertEquals("OOP, class", saved.getTags());
        assertTrue(saved.getCodeExamples().contains("class A {}"));
        assertEquals("https://docs.oracle.com", saved.getSource());
        assertTrue(saved.getExternalId().startsWith("devready-xl-"));
    }

    @Test
    @DisplayName("File thiếu cột / có cột lạ (kể cả 'level' kiểu cũ) / lặp cột: từ chối cả file, không lưu gì")
    void headers_missingUnknownOrDuplicated_rejectWholeFile() {
        List<String> missing = HEADERS.stream().filter(h -> !h.equals("difficultyLevel") && !h.equals("source")).toList();
        AdminQuestionBankBatchImportResponse res1 = service.importQuestionsBatch(batch(missing, validRow(2, "Q1?")));
        assertTrue(res1.getHeaderErrors().get(0).contains("difficultyLevel"));
        assertTrue(res1.getHeaderErrors().get(0).contains("source"));
        assertEquals(1, res1.getFailedCount());

        List<String> legacy = new ArrayList<>(HEADERS);
        legacy.set(legacy.indexOf("targetLevel"), "level");
        AdminQuestionBankBatchImportResponse res2 = service.importQuestionsBatch(batch(legacy, validRow(2, "Q1?")));
        assertTrue(res2.getHeaderErrors().stream().anyMatch(e -> e.contains("Thiếu cột bắt buộc: targetLevel")));
        assertTrue(res2.getHeaderErrors().stream().anyMatch(e -> e.contains("Cột không được hỗ trợ: level")));

        List<String> alias = new ArrayList<>(HEADERS);
        alias.set(alias.indexOf("module_hint"), "moduleHint");
        assertFalse(service.validateQuestionsBatch(batch(alias, validRow(2, "Q1?"))).getHeaderErrors().isEmpty(),
                "Không chấp nhận alias tên cột");

        List<String> dup = new ArrayList<>(HEADERS);
        dup.add("category");
        assertTrue(service.validateQuestionsBatch(batch(dup, validRow(2, "Q1?"))).getHeaderErrors().stream()
                .anyMatch(e -> e.contains("lặp lại: category")));

        assertTrue(service.validateQuestionsBatch(batch(null, validRow(2, "Q1?"))).getHeaderErrors().size() == 1);
        verify(repository, never()).saveAll(anyList());
    }

    @Test
    @DisplayName("Sai enum: báo đúng dòng & đúng cột, không chấp nhận nhãn tiếng Việt hay giá trị kiểu cũ")
    void rows_invalidEnums_reportedPerColumn() {
        AdminQuestionBankRequest r = validRow(5, "Câu hỏi sai enum?");
        r.setTargetPositions("BACKEND, FRONTEND_DEVELOPER");
        r.setTargetLevel("BASIC");
        r.setDifficultyLevel("Cơ bản");
        r.setQuestionType("QUIZ");
        r.setModuleHint("ALGORITHMS");

        AdminQuestionBankBatchImportResponse res = service.validateQuestionsBatch(batch(HEADERS, r));

        RowResult rr = row(res, 5);
        assertEquals("INVALID", rr.getStatus());
        assertEquals(Set.of("position", "targetLevel", "difficultyLevel", "questionType", "module_hint"), errorColumns(rr));
        assertTrue(rr.getErrors().stream().anyMatch(e -> e.getMessage().contains("BACKEND") && "position".equals(e.getColumn())));
        assertEquals(1, res.getInvalidCount());
    }

    @Test
    @DisplayName("Dữ liệu trống: thiếu giá trị bắt buộc bị báo theo cột; cột tùy chọn trống được lưu NULL, không đặt mặc định")
    void rows_blankValues_requiredVsOptional() {
        AdminQuestionBankRequest blank = AdminQuestionBankRequest.builder().rowNumber(3)
                .targetPositions(" ").category("").targetLevel("").difficultyLevel(" ").questionType("")
                .moduleHint("").question("  ").answerDetail("").tags("").codeExamples("").source("")
                .build();
        AdminQuestionBankRequest optionalBlank = validRow(4, "Chỉ có giá trị bắt buộc?");
        optionalBlank.setModuleHint("");
        optionalBlank.setAnswerDetail("");
        optionalBlank.setTags(" ");
        optionalBlank.setCodeExamples("");
        optionalBlank.setSource("");

        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(batch(HEADERS, blank, optionalBlank));

        assertEquals(Set.of("position", "category", "targetLevel", "difficultyLevel", "questionType", "content"),
                errorColumns(row(res, 3)));
        assertEquals("IMPORTED", row(res, 4).getStatus());
        InterviewQuestionBank saved = captureSaved().get(0);
        assertNull(saved.getModuleHint());
        assertNull(saved.getAnswerDetail());
        assertNull(saved.getTags());
        assertNull(saved.getSource());
        assertEquals("[]", saved.getCodeExamples());
        assertEquals(1, res.getImportedCount());
        assertEquals(1, res.getFailedCount());
    }

    @Test
    @DisplayName("Nhiều dòng hợp lệ/lỗi xen kẽ: chỉ lưu dòng hợp lệ, đếm thành công & thất bại chính xác")
    void import_manyRows_onlyValidSaved() {
        List<AdminQuestionBankRequest> rows = new ArrayList<>();
        for (int i = 0; i < 300; i++) {
            AdminQuestionBankRequest r = validRow(i + 2, "Câu hỏi số " + i + "?");
            if (i % 10 == 0) {
                r.setDifficultyLevel("HARD");
            }
            rows.add(r);
        }
        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(
                AdminQuestionBankBatchImportRequest.builder().headers(HEADERS).questions(rows).build());

        assertEquals(300, res.getTotalReceived());
        assertEquals(270, res.getImportedCount());
        assertEquals(30, res.getFailedCount());
        assertEquals(270, captureSaved().size());
        assertEquals("INVALID", row(res, 2).getStatus());
        assertEquals("IMPORTED", row(res, 3).getStatus());
    }

    @Test
    @DisplayName("Trùng trong file & trùng CSDL: dòng trùng file bị lỗi; trùng CSDL bị bỏ qua, không ghi đè/cập nhật")
    void duplicates_inFileAndInDb_notOverwritten() {
        UUID existingId = UUID.randomUUID();
        when(repository.findAllIdAndQuestion()).thenReturn(
                List.<Object[]>of(new Object[]{existingId, "  Java là gì?  "}));

        AdminQuestionBankBatchImportRequest req = batch(HEADERS,
                validRow(2, "Câu mới?"),
                validRow(3, "CÂU MỚI?"),
                validRow(4, "java là gì?"));

        AdminQuestionBankBatchImportResponse dry = service.validateQuestionsBatch(req);
        assertEquals("VALID", row(dry, 2).getStatus());
        assertEquals("INVALID", row(dry, 3).getStatus());
        assertTrue(row(dry, 3).getErrors().get(0).getMessage().contains("dòng 2"));
        assertEquals("DUPLICATE_IN_DB", row(dry, 4).getStatus());
        assertEquals(1, dry.getDuplicateInDbCount());
        verify(repository, never()).saveAll(anyList());

        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(req);
        assertEquals(1, res.getImportedCount());
        assertEquals(1, res.getSkippedCount());
        assertEquals(0, res.getUpdatedCount());
        assertEquals("SKIPPED_DUPLICATE", row(res, 4).getStatus());
        verify(repository, never()).findById(any());
        assertEquals(1, captureSaved().size());
    }

    @Test
    @DisplayName("Ghi đè (chỉ khi bật): khớp đúng 1 câu thì cập nhật đủ 11 trường; khớp nhiều câu thì từ chối")
    void overwrite_singleMatchUpdated_ambiguousRejected() {
        UUID oneId = UUID.randomUUID();
        UUID dupA = UUID.randomUUID();
        UUID dupB = UUID.randomUUID();
        when(repository.findAllIdAndQuestion()).thenReturn(List.of(
                new Object[]{oneId, "Câu cũ?"},
                new Object[]{dupA, "Câu bị trùng sẵn?"},
                new Object[]{dupB, "câu bị trùng sẵn?"}));
        InterviewQuestionBank existing = InterviewQuestionBank.builder().id(oneId).externalId("old")
                .question("Câu cũ?").category("Old").targetLevel(TargetLevel.FRESHER)
                .difficultyLevel(DifficultyLevel.ADVANCED).build();
        when(repository.findById(oneId)).thenReturn(Optional.of(existing));

        AdminQuestionBankBatchImportRequest req = batch(HEADERS, validRow(2, "Câu cũ?"), validRow(3, "Câu bị trùng sẵn?"));
        req.setOverwriteDuplicates(true);
        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(req);

        assertEquals("UPDATED", row(res, 2).getStatus());
        assertEquals("INVALID", row(res, 3).getStatus());
        assertEquals(TargetLevel.INTERN, existing.getTargetLevel());
        assertEquals(DifficultyLevel.BASIC, existing.getDifficultyLevel());
        assertEquals("Java Core", existing.getCategory());
        assertEquals("old", existing.getExternalId());
        verify(repository, never()).findById(dupA);
        verify(repository, never()).findById(dupB);
    }

    @Test
    @DisplayName("codeSnippet & expectedKeywords: JSON hợp lệ được lưu; JSON sai, code trống, marker thiếu bị báo ở cột codeSnippet")
    void codeSnippet_validation() {
        AdminQuestionBankRequest ok = validRow(2, "Đọc đoạn code {{code:c1}} và cho biết kết quả?");
        ok.setCodeExamples("[{\"id\":\"c1\",\"language\":\"JAVA\",\"code\":\"System.out.println(1);\"}]");
        ok.setTags("println, stdout");
        AdminQuestionBankRequest badJson = validRow(3, "Q3?");
        badJson.setCodeExamples("[{\"id\":\"c1\",\"code\":");
        AdminQuestionBankRequest emptyCode = validRow(4, "Q4?");
        emptyCode.setCodeExamples("[{\"id\":\"c1\",\"code\":\"  \"}]");
        AdminQuestionBankRequest missingMarker = validRow(5, "Q5?");
        missingMarker.setAnswerDetail("Xem {{code:c9}}");

        AdminQuestionBankBatchImportResponse res = service.importQuestionsBatch(
                batch(HEADERS, ok, badJson, emptyCode, missingMarker));

        assertEquals("IMPORTED", row(res, 2).getStatus());
        for (int n : new int[]{3, 4, 5}) {
            assertEquals(Set.of("codeSnippet"), errorColumns(row(res, n)), "Dòng " + n);
        }
        InterviewQuestionBank saved = captureSaved().get(0);
        assertEquals("println, stdout", saved.getTags());
        assertTrue(saved.getCodeExamples().contains("System.out.println(1);"));
    }
}
