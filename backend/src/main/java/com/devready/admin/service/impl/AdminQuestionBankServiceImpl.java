package com.devready.admin.service.impl;

import com.devready.admin.dto.request.AdminQuestionBankRequest;
import com.devready.admin.dto.response.AdminQuestionBankResponse;
import com.devready.admin.service.AdminQuestionBankService;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminQuestionBankServiceImpl implements AdminQuestionBankService {

    private final InterviewQuestionBankRepository questionBankRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminQuestionBankResponse> getQuestions(
            String search,
            String position,
            String level,
            String category,
            String questionType,
            int page,
            int size
    ) {
        Specification<InterviewQuestionBank> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("question")), pattern),
                        cb.like(cb.lower(root.get("category")), pattern),
                        cb.like(cb.lower(root.get("tags")), pattern)
                ));
            }

            if (position != null && !position.isBlank() && !position.equalsIgnoreCase("ALL")) {
                predicates.add(cb.like(cb.upper(root.get("targetPositions")), "%" + position.trim().toUpperCase() + "%"));
            }

            if (level != null && !level.isBlank() && !level.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(cb.upper(root.get("targetLevel")), level.trim().toUpperCase()));
            }

            if (category != null && !category.isBlank() && !category.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (questionType != null && !questionType.isBlank() && !questionType.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(cb.upper(root.get("questionType")), questionType.trim().toUpperCase()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size), Sort.by(Sort.Direction.DESC, "createdAt"));
        return questionBankRepository.findAll(spec, pageable).map(this::mapToResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminQuestionBankResponse getQuestionById(UUID id) {
        InterviewQuestionBank question = questionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi với ID: " + id));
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
                .targetPositions(request.getTargetPositions() != null ? request.getTargetPositions() : "BACKEND_DEVELOPER,FRONTEND_DEVELOPER")
                .targetLevel(request.getTargetLevel() != null ? request.getTargetLevel() : "INTERN")
                .questionType(request.getQuestionType() != null ? request.getQuestionType() : "TECHNICAL")
                .source(request.getSource() != null ? request.getSource() : "DevReady RAG Bank")
                .build();

        InterviewQuestionBank saved = questionBankRepository.save(question);
        log.info(">>> [AdminQuestionBank] Đã tạo câu hỏi phỏng vấn mới id: {}, externalId: {}", saved.getId(), saved.getExternalId());
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public AdminQuestionBankResponse updateQuestion(UUID id, AdminQuestionBankRequest request) {
        InterviewQuestionBank question = questionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi với ID: " + id));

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
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi với ID: " + id));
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
