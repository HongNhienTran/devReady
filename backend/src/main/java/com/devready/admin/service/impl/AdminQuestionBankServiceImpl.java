package com.devready.admin.service.impl;

import com.devready.admin.cache.AdminRedisCacheHelper;
import com.devready.ai.embedding.SemanticEmbeddingService;
import com.devready.ai.embedding.VectorEmbeddingRepository;
import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse.FieldError;
import com.devready.admin.dto.response.AdminQuestionBankResponse;
import com.devready.admin.dto.response.AdminQuestionBankSummaryResponse;
import com.devready.admin.service.AdminQuestionBankService;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.TargetLevel;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.*;

@Slf4j
@Service
public class AdminQuestionBankServiceImpl implements AdminQuestionBankService {

    private static final int DEFAULT_PAGE_SIZE = 20;
    private static final int MAX_PAGE_SIZE = 50;

    private final InterviewQuestionBankRepository questionBankRepository;
    private final EntityManager entityManager;
    private final AdminRedisCacheHelper cacheHelper;
    private final SemanticEmbeddingService embeddingService;
    private final VectorEmbeddingRepository vectorRepository;

    private static final String QUESTION_STATS_CACHE_KEY = "admin:question-bank:stats";

    public AdminQuestionBankServiceImpl(
            InterviewQuestionBankRepository questionBankRepository,
            EntityManager entityManager) {
        this(questionBankRepository, entityManager, new AdminRedisCacheHelper(null, new ObjectMapper()), null, null);
    }

    @Autowired
    public AdminQuestionBankServiceImpl(
            InterviewQuestionBankRepository questionBankRepository,
            EntityManager entityManager,
            AdminRedisCacheHelper cacheHelper,
            @Autowired(required = false) SemanticEmbeddingService embeddingService,
            @Autowired(required = false) VectorEmbeddingRepository vectorRepository) {
        this.questionBankRepository = questionBankRepository;
        this.entityManager = entityManager;
        this.cacheHelper = cacheHelper;
        this.embeddingService = embeddingService;
        this.vectorRepository = vectorRepository;
    }

    private void syncQuestionEmbedding(InterviewQuestionBank q) {
        if (q == null || q.getId() == null || embeddingService == null || !embeddingService.isAvailable()
                || vectorRepository == null || !vectorRepository.isPgVectorAvailable()) {
            return;
        }
        String text = embeddingService.buildQuestionEmbeddingText(q.getQuestion(), q.getCategory(), q.getTags());
        String literal = embeddingService.toPgVectorLiteral(embeddingService.embed(text));
        if (literal != null) {
            vectorRepository.updateQuestionEmbedding(q.getId(), literal);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminQuestionBankSummaryResponse> getQuestions(
            String search,
            String position,
            String targetLevel,
            String difficultyLevel,
            String category,
            String questionType,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = size <= 0 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);

        // Sắp xếp ổn định: created_at DESC kết hợp id DESC làm khóa phụ để tránh trùng
        // hoặc bỏ sót giữa các trang
        Sort stableSort = Sort.by(
                Sort.Order.desc("createdAt"),
                Sort.Order.desc("id"));
        Pageable pageable = PageRequest.of(safePage, safeSize, stableSort);

        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        // 1. Truy vấn danh sách với Constructor Projection:
        // Chỉ lấy các cột hiển thị trên thẻ danh sách, KHÔNG tải answer_detail,
        // code_examples, tags, source
        CriteriaQuery<AdminQuestionBankSummaryResponse> dataQuery = cb
                .createQuery(AdminQuestionBankSummaryResponse.class);
        Root<InterviewQuestionBank> root = dataQuery.from(InterviewQuestionBank.class);

        List<Predicate> dataPredicates = buildFilterPredicates(
                cb, root, search, position, targetLevel, difficultyLevel, category, questionType);

        Predicate hasAnswer = cb.and(
                cb.isNotNull(root.get("answerDetail")),
                cb.greaterThan(cb.length(root.get("answerDetail")), 0));
        Predicate hasCode = cb.and(
                cb.isNotNull(root.get("codeExamples")),
                cb.greaterThan(cb.length(root.get("codeExamples")), 2));
        Predicate hasTags = cb.and(
                cb.isNotNull(root.get("tags")),
                cb.greaterThan(cb.length(root.get("tags")), 0));
        Expression<Boolean> hasDetailExpr = cb.<Boolean>selectCase()
                .when(cb.or(hasAnswer, hasCode, hasTags), Boolean.TRUE)
                .otherwise(Boolean.FALSE);

        dataQuery.select(cb.construct(
                AdminQuestionBankSummaryResponse.class,
                root.get("id"),
                root.get("externalId"),
                root.get("question"),
                root.get("category"),
                root.get("targetPositions"),
                root.get("targetLevel"),
                root.get("difficultyLevel"),
                root.get("questionType"),
                hasDetailExpr,
                root.get("createdAt"),
                root.get("updatedAt")));

        if (!dataPredicates.isEmpty()) {
            dataQuery.where(cb.and(dataPredicates.toArray(new Predicate[0])));
        }

        dataQuery.orderBy(
                cb.desc(root.get("createdAt")),
                cb.desc(root.get("id")));

        TypedQuery<AdminQuestionBankSummaryResponse> typedQuery = entityManager.createQuery(dataQuery);
        typedQuery.setFirstResult((int) pageable.getOffset());
        typedQuery.setMaxResults(pageable.getPageSize());
        List<AdminQuestionBankSummaryResponse> content = typedQuery.getResultList();

        // 2. Truy vấn tổng số bản ghi khớp bộ lọc
        CriteriaQuery<Long> countQuery = cb.createQuery(Long.class);
        Root<InterviewQuestionBank> countRoot = countQuery.from(InterviewQuestionBank.class);
        List<Predicate> countPredicates = buildFilterPredicates(
                cb, countRoot, search, position, targetLevel, difficultyLevel, category, questionType);
        countQuery.select(cb.count(countRoot));
        if (!countPredicates.isEmpty()) {
            countQuery.where(cb.and(countPredicates.toArray(new Predicate[0])));
        }
        long totalElements = entityManager.createQuery(countQuery).getSingleResult();

        return new PageImpl<>(content, pageable, totalElements);
    }

    private List<Predicate> buildFilterPredicates(
            CriteriaBuilder cb,
            Root<InterviewQuestionBank> root,
            String search,
            String position,
            String targetLevel,
            String difficultyLevel,
            String category,
            String questionType) {
        List<Predicate> predicates = new ArrayList<>();

        if (search != null && !search.isBlank()) {
            String[] keywords = search.trim().toLowerCase().split("\\s+");
            for (String kw : keywords) {
                if (kw.isBlank())
                    continue;
                String escaped = kw
                        .replace("\\", "\\\\")
                        .replace("%", "\\%")
                        .replace("_", "\\_");
                String pattern = "%" + escaped + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("question")), pattern, '\\'),
                        cb.like(cb.lower(root.get("category")), pattern, '\\'),
                        cb.like(cb.lower(root.get("tags")), pattern, '\\'),
                        cb.like(cb.lower(root.get("answerDetail")), pattern, '\\'),
                        cb.like(cb.lower(root.get("externalId")), pattern, '\\')));
            }
        }

        if (position != null && !position.isBlank() && !position.equalsIgnoreCase("ALL")) {
            predicates.add(cb.like(
                    cb.upper(root.get("targetPositions")),
                    "%" + position.trim().toUpperCase() + "%"));
        }

        if (targetLevel != null && !targetLevel.isBlank() && !targetLevel.equalsIgnoreCase("ALL")) {
            TargetLevel resolved = TargetLevel.fromStrict(targetLevel);
            predicates.add(resolved != null
                    ? cb.equal(root.get("targetLevel"), resolved)
                    : cb.disjunction());
        }

        if (difficultyLevel != null && !difficultyLevel.isBlank() && !difficultyLevel.equalsIgnoreCase("ALL")) {
            DifficultyLevel resolved = DifficultyLevel.fromStrict(difficultyLevel);
            predicates.add(resolved != null
                    ? cb.equal(root.get("difficultyLevel"), resolved)
                    : cb.disjunction());
        }

        if (category != null && !category.isBlank() && !category.equalsIgnoreCase("ALL")) {
            predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
        }

        if (questionType != null && !questionType.isBlank() && !questionType.equalsIgnoreCase("ALL")) {
            predicates.add(cb.equal(cb.upper(root.get("questionType")), questionType.trim().toUpperCase()));
        }

        return predicates;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminQuestionBankResponse getQuestionById(UUID id) {
        InterviewQuestionBank question = questionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + id));
        return mapToResponse(question);
    }

    @Override
    @Transactional
    public AdminQuestionBankResponse createQuestion(AdminQuestionBankRequest request) {
        String extId = request.getExternalId();
        if (extId == null || extId.isBlank()) {
            extId = "devready-q-" + UUID.randomUUID().toString().substring(0, 8);
        } else if (questionBankRepository.existsByExternalId(extId)) {
            extId = extId + "-" + UUID.randomUUID().toString().substring(0, 4);
        }

        InterviewQuestionBank question = InterviewQuestionBank.builder()
                .externalId(extId)
                .question(request.getQuestion().trim())
                .answerDetail(request.getAnswerDetail())
                .codeExamples(request.getCodeExamples())
                .category(request.getCategory().trim())
                .tags(request.getTags())
                .targetPositions(request.getTargetPositions() != null ? request.getTargetPositions()
                        : "BACKEND_DEVELOPER,FRONTEND_DEVELOPER")
                .targetLevel(requireTargetLevel(request.getTargetLevel(), TargetLevel.INTERN))
                .difficultyLevel(requireDifficultyLevel(request.getDifficultyLevel(), DifficultyLevel.BASIC))
                .questionType(request.getQuestionType() != null ? request.getQuestionType() : "TECHNICAL")
                .source(request.getSource() != null ? request.getSource() : "DevReady RAG Bank")
                .build();

        InterviewQuestionBank saved = questionBankRepository.save(question);
        syncQuestionEmbedding(saved);
        if (cacheHelper != null) {
            cacheHelper.evict(QUESTION_STATS_CACHE_KEY);
        }
        log.info(">>> [AdminQuestionBank] Đã tạo câu hỏi phỏng vấn mới id: {}, externalId: {}", saved.getId(),
                saved.getExternalId());
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminQuestionBankBatchImportResponse validateQuestionsBatch(AdminQuestionBankBatchImportRequest batchRequest) {
        return processBatch(batchRequest, true);
    }

    @Override
    @Transactional
    public AdminQuestionBankBatchImportResponse importQuestionsBatch(AdminQuestionBankBatchImportRequest batchRequest) {
        return processBatch(batchRequest, false);
    }

    /**
     * Kiểm tra (dryRun) hoặc import file Excel 10 cột. Bước import luôn kiểm tra lại toàn bộ trước khi ghi,
     * chỉ lưu các dòng hợp lệ; dòng lỗi được báo theo dòng/cột và không được ghi.
     * Chống trùng theo nội dung câu hỏi (trim, không phân biệt hoa/thường) trong file và với CSDL.
     */
    private AdminQuestionBankBatchImportResponse processBatch(AdminQuestionBankBatchImportRequest batchRequest,
            boolean dryRun) {
        List<AdminQuestionBankRequest> items = batchRequest.getQuestions() != null
                ? batchRequest.getQuestions()
                : List.of();
        boolean overwrite = Boolean.TRUE.equals(batchRequest.getOverwriteDuplicates());

        AdminQuestionBankBatchImportResponse response = AdminQuestionBankBatchImportResponse.builder()
                .dryRun(dryRun)
                .totalReceived(items.size())
                .build();

        List<String> headerErrors = QuestionBankImportValidator.validateHeaders(batchRequest.getHeaders());
        if (!headerErrors.isEmpty()) {
            response.setHeaderErrors(headerErrors);
            response.setInvalidCount(items.size());
            response.setFailedCount(dryRun ? 0 : items.size());
            return response;
        }

        Map<String, List<UUID>> existingByKey = loadExistingQuestionIndex();
        Map<String, Integer> firstRowByKey = new HashMap<>();
        List<InterviewQuestionBank> entitiesToSave = new ArrayList<>();

        for (int i = 0; i < items.size(); i++) {
            AdminQuestionBankRequest req = items.get(i);
            int rowNumber = req != null && req.getRowNumber() != null ? req.getRowNumber() : i + 2;
            QuestionBankImportValidator.ValidatedRow row = QuestionBankImportValidator.validateRow(req, rowNumber);
            List<FieldError> errors = new ArrayList<>(row.errors());

            if (row.duplicateKey() != null) {
                Integer firstRow = firstRowByKey.putIfAbsent(row.duplicateKey(), rowNumber);
                if (firstRow != null) {
                    errors.add(new FieldError("content",
                            "Trùng nội dung câu hỏi với dòng " + firstRow + " trong cùng file."));
                }
            }

            List<UUID> matches = row.duplicateKey() != null
                    ? existingByKey.getOrDefault(row.duplicateKey(), List.of())
                    : List.of();
            if (errors.isEmpty() && overwrite && matches.size() > 1) {
                errors.add(new FieldError("content", "Nội dung khớp " + matches.size()
                        + " câu hỏi trong CSDL nên không thể ghi đè an toàn."));
            }

            String status;
            if (!errors.isEmpty()) {
                status = "INVALID";
                response.setInvalidCount(response.getInvalidCount() + 1);
                if (!dryRun) {
                    response.setFailedCount(response.getFailedCount() + 1);
                }
            } else if (matches.isEmpty()) {
                response.setValidCount(response.getValidCount() + 1);
                if (dryRun) {
                    status = "VALID";
                } else {
                    status = "IMPORTED";
                    entitiesToSave.add(buildNewQuestion(row));
                    response.setImportedCount(response.getImportedCount() + 1);
                }
            } else {
                response.setDuplicateInDbCount(response.getDuplicateInDbCount() + 1);
                if (dryRun) {
                    status = "DUPLICATE_IN_DB";
                } else if (!overwrite) {
                    status = "SKIPPED_DUPLICATE";
                    response.setSkippedCount(response.getSkippedCount() + 1);
                } else {
                    status = "UPDATED";
                    InterviewQuestionBank existing = questionBankRepository.findById(matches.get(0))
                            .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                                    "Không tìm thấy câu hỏi cần ghi đè ở dòng " + rowNumber));
                    applyImportedFields(existing, row);
                    entitiesToSave.add(existing);
                    response.setUpdatedCount(response.getUpdatedCount() + 1);
                }
            }

            response.getRows().add(AdminQuestionBankBatchImportResponse.RowResult.builder()
                    .rowNumber(rowNumber)
                    .status(status)
                    .errors(errors)
                    .build());
        }

        if (!dryRun && !entitiesToSave.isEmpty()) {
            List<InterviewQuestionBank> savedBatch = questionBankRepository.saveAll(entitiesToSave);
            savedBatch.forEach(this::syncQuestionEmbedding);
            if (cacheHelper != null) {
                cacheHelper.evict(QUESTION_STATS_CACHE_KEY);
            }
        }

        log.info(">>> [AdminQuestionBank] {} Excel: tổng={}, hợp lệ mới={}, trùng CSDL={}, lỗi={}, thêm mới={}, cập nhật={}, bỏ qua={}",
                dryRun ? "Kiểm tra" : "Import", response.getTotalReceived(), response.getValidCount(),
                response.getDuplicateInDbCount(), response.getInvalidCount(), response.getImportedCount(),
                response.getUpdatedCount(), response.getSkippedCount());
        return response;
    }

    /** Chỉ mục nội dung câu hỏi đã có trong CSDL (khóa chuẩn hóa -> danh sách id). */
    private Map<String, List<UUID>> loadExistingQuestionIndex() {
        Map<String, List<UUID>> index = new HashMap<>();
        for (Object[] row : questionBankRepository.findAllIdAndQuestion()) {
            String key = QuestionBankImportValidator.duplicateKey((String) row[1]);
            if (key != null) {
                index.computeIfAbsent(key, k -> new ArrayList<>()).add((UUID) row[0]);
            }
        }
        return index;
    }

    private InterviewQuestionBank buildNewQuestion(QuestionBankImportValidator.ValidatedRow row) {
        InterviewQuestionBank created = InterviewQuestionBank.builder()
                .externalId("devready-xl-" + UUID.randomUUID())
                .build();
        applyImportedFields(created, row);
        return created;
    }

    /** Ánh xạ đủ 10 cột Excel vào entity (targetLevel & difficultyLevel lưu riêng biệt). */
    private static void applyImportedFields(InterviewQuestionBank target, QuestionBankImportValidator.ValidatedRow row) {
        target.setTargetPositions(row.targetPositions());     // position
        target.setCategory(row.category());                   // category
        target.setTargetLevel(row.targetLevel());             // targetLevel
        target.setDifficultyLevel(row.difficultyLevel());     // difficultyLevel
        target.setQuestionType(row.questionType());           // questionType
        target.setQuestion(row.question());                   // content
        target.setAnswerDetail(row.answerDetail());           // sampleAnswer
        target.setTags(row.tags());                           // expectedKeywords
        target.setCodeExamples(row.codeExamples());           // codeSnippet
        target.setSource(row.source());                       // source
    }

    @Override
    @Transactional
    public AdminQuestionBankResponse updateQuestion(UUID id, AdminQuestionBankRequest request) {
        InterviewQuestionBank question = questionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + id));

        question.setQuestion(request.getQuestion().trim());
        question.setAnswerDetail(request.getAnswerDetail());
        question.setCodeExamples(request.getCodeExamples());
        question.setCategory(request.getCategory().trim());
        question.setTags(request.getTags());
        if (request.getTargetPositions() != null) {
            question.setTargetPositions(request.getTargetPositions());
        }
        if (request.getTargetLevel() != null && !request.getTargetLevel().isBlank()) {
            question.setTargetLevel(requireTargetLevel(request.getTargetLevel(), question.getTargetLevel()));
        }
        if (request.getDifficultyLevel() != null && !request.getDifficultyLevel().isBlank()) {
            question.setDifficultyLevel(requireDifficultyLevel(request.getDifficultyLevel(), question.getDifficultyLevel()));
        }
        if (request.getQuestionType() != null) {
            question.setQuestionType(request.getQuestionType());
        }
        if (request.getSource() != null) {
            question.setSource(request.getSource());
        }

        InterviewQuestionBank updated = questionBankRepository.save(question);
        syncQuestionEmbedding(updated);
        if (cacheHelper != null) {
            cacheHelper.evict(QUESTION_STATS_CACHE_KEY);
        }
        log.info(">>> [AdminQuestionBank] Cập nhật thành công câu hỏi id: {}", updated.getId());
        return mapToResponse(updated);
    }

    @Override
    @Transactional
    public void deleteQuestion(UUID id) {
        InterviewQuestionBank question = questionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + id));
        questionBankRepository.delete(question);
        if (cacheHelper != null) {
            cacheHelper.evict(QUESTION_STATS_CACHE_KEY);
        }
        log.info(">>> [AdminQuestionBank] Đã xóa câu hỏi id: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public Map<String, Object> getQuestionBankStats() {
        if (cacheHelper == null) {
            return computeQuestionBankStats();
        }
        return cacheHelper.getOrCompute(
                QUESTION_STATS_CACHE_KEY,
                Duration.ofMinutes(10),
                Map.class,
                this::computeQuestionBankStats
        );
    }

    private Map<String, Object> computeQuestionBankStats() {
        long total = questionBankRepository.count();
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalQuestions", total);

        List<String> distinctCategories = questionBankRepository.findDistinctCategories();
        stats.put("categories", distinctCategories);

        List<String> distinctQuestionTypes = questionBankRepository.findDistinctQuestionTypes();
        stats.put("questionTypes", distinctQuestionTypes);

        Set<String> normalizedPositions = new LinkedHashSet<>();
        for (String rawPos : questionBankRepository.findDistinctTargetPositions()) {
            if (rawPos == null)
                continue;
            for (String part : rawPos.split(",")) {
                String trimmed = part.trim().toUpperCase();
                if (!trimmed.isEmpty()) {
                    normalizedPositions.add(trimmed);
                }
            }
        }
        stats.put("positions", new ArrayList<>(normalizedPositions));

        // Thống kê riêng theo cấp bậc và độ khó (luôn đủ mọi giá trị enum, kể cả 0)
        Map<String, Long> targetLevelCounts = new LinkedHashMap<>();
        for (TargetLevel lvl : TargetLevel.values()) {
            targetLevelCounts.put(lvl.name(), 0L);
        }
        for (Object[] row : questionBankRepository.countGroupByTargetLevel()) {
            if (row[0] instanceof TargetLevel lvl) {
                targetLevelCounts.put(lvl.name(), ((Number) row[1]).longValue());
            }
        }
        Map<String, Long> difficultyLevelCounts = new LinkedHashMap<>();
        for (DifficultyLevel diff : DifficultyLevel.values()) {
            difficultyLevelCounts.put(diff.name(), 0L);
        }
        for (Object[] row : questionBankRepository.countGroupByDifficultyLevel()) {
            if (row[0] instanceof DifficultyLevel diff) {
                difficultyLevelCounts.put(diff.name(), ((Number) row[1]).longValue());
            }
        }
        stats.put("targetLevels", Arrays.stream(TargetLevel.values()).map(Enum::name).toList());
        stats.put("difficultyLevels", Arrays.stream(DifficultyLevel.values()).map(Enum::name).toList());
        stats.put("targetLevelCounts", targetLevelCounts);
        stats.put("difficultyLevelCounts", difficultyLevelCounts);

        return stats;
    }

    /**
     * Chuẩn hóa nghiêm ngặt cấp bậc cho CRUD: rỗng -> giá trị mặc định; không hợp lệ -> báo lỗi rõ cách sửa.
     */
    private TargetLevel requireTargetLevel(String raw, TargetLevel fallback) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        TargetLevel resolved = TargetLevel.fromStrict(raw);
        if (resolved == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Cấp bậc '" + raw + "' không hợp lệ. Chỉ chấp nhận INTERN hoặc FRESHER.");
        }
        return resolved;
    }

    /**
     * Chuẩn hóa nghiêm ngặt độ khó cho CRUD: rỗng -> giá trị mặc định; không hợp lệ -> báo lỗi rõ cách sửa.
     */
    private DifficultyLevel requireDifficultyLevel(String raw, DifficultyLevel fallback) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        DifficultyLevel resolved = DifficultyLevel.fromStrict(raw);
        if (resolved == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Độ khó '" + raw + "' không hợp lệ. Chỉ chấp nhận BASIC, INTERMEDIATE hoặc ADVANCED.");
        }
        return resolved;
    }

    private AdminQuestionBankResponse mapToResponse(InterviewQuestionBank entity) {
        return AdminQuestionBankResponse.builder()
                .id(entity.getId())
                .externalId(entity.getExternalId())
                .question(entity.getQuestion())
                .answerDetail(entity.getAnswerDetail())
                .codeExamples(entity.getCodeExamples())
                .category(entity.getCategory())
                .tags(entity.getTags())
                .targetPositions(entity.getTargetPositions())
                .targetLevel(entity.getTargetLevel())
                .difficultyLevel(entity.getDifficultyLevel())
                .questionType(entity.getQuestionType())
                .source(entity.getSource())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
