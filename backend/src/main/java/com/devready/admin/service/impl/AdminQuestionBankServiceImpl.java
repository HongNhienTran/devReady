package com.devready.admin.service.impl;

import com.devready.admin.dto.request.AdminQuestionBankBatchImportRequest;
import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankBatchImportResponse;
import com.devready.admin.dto.response.AdminQuestionBankResponse;
import com.devready.admin.dto.response.AdminQuestionBankSummaryResponse;
import com.devready.admin.service.AdminQuestionBankService;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminQuestionBankServiceImpl implements AdminQuestionBankService {

    private static final int DEFAULT_PAGE_SIZE = 20;
    private static final int MAX_PAGE_SIZE = 50;

    private final InterviewQuestionBankRepository questionBankRepository;
    private final EntityManager entityManager;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminQuestionBankSummaryResponse> getQuestions(
            String search,
            String position,
            String level,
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
                cb, root, search, position, level, category, questionType);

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
                cb, countRoot, search, position, level, category, questionType);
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
            String level,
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

        if (level != null && !level.isBlank() && !level.equalsIgnoreCase("ALL")) {
            String normalizedLevel = level.trim().toUpperCase();
            if ("INTERN".equals(normalizedLevel) || "CƠ BẢN".equals(normalizedLevel)) {
                predicates.add(cb.upper(root.get("targetLevel")).in("INTERN", "CƠ BẢN"));
            } else if ("FRESHER".equals(normalizedLevel) || "TRUNG BÌNH".equals(normalizedLevel)) {
                predicates.add(cb.upper(root.get("targetLevel")).in("FRESHER", "TRUNG BÌNH"));
            } else {
                predicates.add(cb.equal(cb.upper(root.get("targetLevel")), normalizedLevel));
            }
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
                .targetLevel(request.getTargetLevel() != null ? request.getTargetLevel() : "INTERN")
                .questionType(request.getQuestionType() != null ? request.getQuestionType() : "TECHNICAL")
                .source(request.getSource() != null ? request.getSource() : "DevReady RAG Bank")
                .build();

        InterviewQuestionBank saved = questionBankRepository.save(question);
        log.info(">>> [AdminQuestionBank] Đã tạo câu hỏi phỏng vấn mới id: {}, externalId: {}", saved.getId(),
                saved.getExternalId());
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public AdminQuestionBankBatchImportResponse importQuestionsBatch(AdminQuestionBankBatchImportRequest batchRequest) {
        List<AdminQuestionBankRequest> items = batchRequest.getQuestions();
        boolean overwrite = Boolean.TRUE.equals(batchRequest.getOverwriteDuplicates());

        int totalReceived = items != null ? items.size() : 0;
        int importedCount = 0;
        int updatedCount = 0;
        int skippedCount = 0;

        if (items == null || items.isEmpty()) {
            return AdminQuestionBankBatchImportResponse.builder()
                    .totalReceived(0)
                    .importedCount(0)
                    .updatedCount(0)
                    .skippedCount(0)
                    .build();
        }

        List<InterviewQuestionBank> entitiesToSave = new ArrayList<>();
        Set<String> seenQuestionsInBatch = new HashSet<>();

        for (AdminQuestionBankRequest req : items) {
            if (req == null || req.getQuestion() == null || req.getQuestion().isBlank()
                    || req.getCategory() == null || req.getCategory().isBlank()) {
                skippedCount++;
                continue;
            }

            String normalizedKey = req.getQuestion().trim().toLowerCase();
            if (!seenQuestionsInBatch.add(normalizedKey)) {
                skippedCount++;
                continue;
            }

            Optional<InterviewQuestionBank> existingOpt =
                    questionBankRepository.findFirstByQuestionTrimmed(req.getQuestion());

            if (existingOpt.isPresent()) {
                if (!overwrite) {
                    skippedCount++;
                    continue;
                }
                InterviewQuestionBank existing = existingOpt.get();
                existing.setQuestion(req.getQuestion().trim());
                existing.setAnswerDetail(req.getAnswerDetail());
                existing.setCodeExamples(req.getCodeExamples() != null ? req.getCodeExamples() : "[]");
                existing.setCategory(req.getCategory().trim());
                existing.setTags(req.getTags());
                if (req.getTargetPositions() != null && !req.getTargetPositions().isBlank()) {
                    existing.setTargetPositions(req.getTargetPositions().trim());
                }
                if (req.getTargetLevel() != null && !req.getTargetLevel().isBlank()) {
                    existing.setTargetLevel(req.getTargetLevel().trim());
                }
                if (req.getQuestionType() != null && !req.getQuestionType().isBlank()) {
                    existing.setQuestionType(req.getQuestionType().trim());
                }
                if (req.getSource() != null && !req.getSource().isBlank()) {
                    existing.setSource(req.getSource().trim());
                }
                entitiesToSave.add(existing);
                updatedCount++;
            } else {
                String extId = "devready-xl-" + UUID.randomUUID().toString().substring(0, 8);
                InterviewQuestionBank created = InterviewQuestionBank.builder()
                        .externalId(extId)
                        .question(req.getQuestion().trim())
                        .answerDetail(req.getAnswerDetail())
                        .codeExamples(req.getCodeExamples() != null ? req.getCodeExamples() : "[]")
                        .category(req.getCategory().trim())
                        .tags(req.getTags())
                        .targetPositions(req.getTargetPositions() != null && !req.getTargetPositions().isBlank()
                                ? req.getTargetPositions().trim()
                                : "BACKEND_DEVELOPER")
                        .targetLevel(req.getTargetLevel() != null && !req.getTargetLevel().isBlank()
                                ? req.getTargetLevel().trim()
                                : "INTERN")
                        .questionType(req.getQuestionType() != null && !req.getQuestionType().isBlank()
                                ? req.getQuestionType().trim()
                                : "TECHNICAL")
                        .source(req.getSource() != null && !req.getSource().isBlank()
                                ? req.getSource().trim()
                                : "Excel Import")
                        .build();
                entitiesToSave.add(created);
                importedCount++;
            }
        }

        if (!entitiesToSave.isEmpty()) {
            questionBankRepository.saveAll(entitiesToSave);
        }

        log.info(">>> [AdminQuestionBank] Import Excel hoàn tất: tổng={}, thêm mới={}, cập nhật={}, bỏ qua={}",
                totalReceived, importedCount, updatedCount, skippedCount);

        return AdminQuestionBankBatchImportResponse.builder()
                .totalReceived(totalReceived)
                .importedCount(importedCount)
                .updatedCount(updatedCount)
                .skippedCount(skippedCount)
                .build();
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
        if (request.getTargetLevel() != null) {
            question.setTargetLevel(request.getTargetLevel());
        }
        if (request.getQuestionType() != null) {
            question.setQuestionType(request.getQuestionType());
        }
        if (request.getSource() != null) {
            question.setSource(request.getSource());
        }

        InterviewQuestionBank updated = questionBankRepository.save(question);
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
        log.info(">>> [AdminQuestionBank] Đã xóa câu hỏi id: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getQuestionBankStats() {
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

        return stats;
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
                .questionType(entity.getQuestionType())
                .source(entity.getSource())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
