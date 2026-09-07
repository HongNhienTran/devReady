package com.devready.admin.service.impl;

import com.devready.admin.dto.request.AdminFlashcardRequest;
import com.devready.admin.dto.request.AdminQuizQuestionRequest;
import com.devready.admin.dto.response.AdminFlashcardResponse;
import com.devready.admin.dto.response.AdminQuizQuestionResponse;
import com.devready.admin.service.AdminLearningService;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.learning.entity.Flashcard;
import com.devready.learning.entity.FlashcardSet;
import com.devready.learning.repository.FlashcardRepository;
import com.devready.learning.repository.FlashcardSetRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminLearningServiceImpl implements AdminLearningService {

    private final FlashcardRepository flashcardRepository;
    private final FlashcardSetRepository flashcardSetRepository;
    private final InterviewQuestionBankRepository interviewQuestionBankRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminFlashcardResponse> getFlashcards(String tech, String level, Pageable pageable) {
        Specification<Flashcard> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Flashcard, FlashcardSet> setJoin = root.join("flashcardSet", JoinType.INNER);

            if (tech != null && !tech.isBlank() && !"ALL".equalsIgnoreCase(tech)) {
                predicates.add(cb.equal(cb.lower(setJoin.get("topic")), tech.toLowerCase().trim()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Flashcard> cardPage = flashcardRepository.findAll(spec, pageable);

        List<AdminFlashcardResponse> responses = cardPage.getContent().stream()
                .map(this::mapToFlashcardResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, cardPage.getTotalElements());
    }

    @Override
    @Transactional
    public AdminFlashcardResponse createFlashcard(AdminFlashcardRequest request) {
        FlashcardSet set;
        if (request.getSetId() != null) {
            set = flashcardSetRepository.findById(request.getSetId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ thẻ"));
        } else {
            String topic = request.getTechnology() != null ? request.getTechnology() : "Chung";
            String title = request.getSetTitle() != null ? request.getSetTitle() : "Bộ Flashcard " + topic;
            set = flashcardSetRepository.save(FlashcardSet.builder()
                    .title(title)
                    .topic(topic)
                    .targetPosition(request.getTargetPosition() != null ? request.getTargetPosition() : "ALL")
                    .total(0)
                    .build());
        }

        Flashcard card = Flashcard.builder()
                .setId(set.getId())
                .term(request.getFrontQuestion())
                .definition(request.getBackAnswer())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .build();

        Flashcard savedCard = flashcardRepository.save(card);
        set.setTotal((int) flashcardRepository.countBySetId(set.getId()));
        flashcardSetRepository.save(set);

        return mapToFlashcardResponse(savedCard);
    }

    @Override
    @Transactional
    public AdminFlashcardResponse updateFlashcard(UUID id, AdminFlashcardRequest request) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ flashcard"));

        card.setTerm(request.getFrontQuestion());
        card.setDefinition(request.getBackAnswer());
        if (request.getSortOrder() != null) {
            card.setSortOrder(request.getSortOrder());
        }

        Flashcard updated = flashcardRepository.save(card);
        return mapToFlashcardResponse(updated);
    }

    @Override
    @Transactional
    public void deleteFlashcard(UUID id) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ flashcard"));
        UUID setId = card.getSetId();
        flashcardRepository.delete(card);

        flashcardSetRepository.findById(setId).ifPresent(s -> {
            s.setTotal((int) flashcardRepository.countBySetId(s.getId()));
            flashcardSetRepository.save(s);
        });
    }

    // ==========================================
    // Quizzes & Question Bank Implementation
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<AdminQuizQuestionResponse> getQuizQuestions(String tech, String level, Pageable pageable) {
        Specification<InterviewQuestionBank> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (tech != null && !tech.isBlank() && !"ALL".equalsIgnoreCase(tech)) {
                predicates.add(cb.equal(cb.lower(root.get("category")), tech.toLowerCase().trim()));
            }

            if (level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level)) {
                predicates.add(cb.equal(cb.upper(root.get("targetLevel")), level.toUpperCase().trim()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<InterviewQuestionBank> questionPage = interviewQuestionBankRepository.findAll(spec, pageable);

        List<AdminQuizQuestionResponse> responses = questionPage.getContent().stream()
                .map(this::mapToQuizResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, questionPage.getTotalElements());
    }

    @Override
    @Transactional
    public AdminQuizQuestionResponse createQuizQuestion(AdminQuizQuestionRequest request) {
        String tagsStr = request.getTags() != null ? String.join(",", request.getTags()) : "";

        InterviewQuestionBank question = InterviewQuestionBank.builder()
                .externalId("ADMIN_Q_" + System.currentTimeMillis())
                .category(request.getTechnology())
                .targetLevel(request.getLevel() != null ? request.getLevel() : "FRESHER")
                .targetPositions(request.getTargetPositions() != null ? request.getTargetPositions() : "ALL")
                .question(request.getQuestionText())
                .answerSummary(request.getAnswerSummary())
                .answerDetail(request.getAnswerDetail())
                .codeExamples(request.getCodeExamples())
                .tags(tagsStr)
                .build();

        InterviewQuestionBank saved = interviewQuestionBankRepository.save(question);
        return mapToQuizResponse(saved);
    }

    @Override
    @Transactional
    public AdminQuizQuestionResponse updateQuizQuestion(UUID id, AdminQuizQuestionRequest request) {
        InterviewQuestionBank q = interviewQuestionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi"));

        q.setCategory(request.getTechnology());
        if (request.getLevel() != null) q.setTargetLevel(request.getLevel());
        if (request.getTargetPositions() != null) q.setTargetPositions(request.getTargetPositions());
        q.setQuestion(request.getQuestionText());
        q.setAnswerSummary(request.getAnswerSummary());
        q.setAnswerDetail(request.getAnswerDetail());
        q.setCodeExamples(request.getCodeExamples());
        if (request.getTags() != null) {
            q.setTags(String.join(",", request.getTags()));
        }

        InterviewQuestionBank updated = interviewQuestionBankRepository.save(q);
        return mapToQuizResponse(updated);
    }

    @Override
    @Transactional
    public void deleteQuizQuestion(UUID id) {
        if (!interviewQuestionBankRepository.existsById(id)) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi");
        }
        interviewQuestionBankRepository.deleteById(id);
    }

    private AdminFlashcardResponse mapToFlashcardResponse(Flashcard card) {
        FlashcardSet set = card.getFlashcardSet();
        return AdminFlashcardResponse.builder()
                .id(card.getId())
                .setId(card.getSetId())
                .setTitle(set != null ? set.getTitle() : "")
                .technology(set != null ? set.getTopic() : "")
                .targetPosition(set != null ? set.getTargetPosition() : "")
                .level("ALL")
                .frontQuestion(card.getTerm())
                .backAnswer(card.getDefinition())
                .sortOrder(card.getSortOrder())
                .createdAt(Instant.now())
                .build();
    }

    private AdminQuizQuestionResponse mapToQuizResponse(InterviewQuestionBank q) {
        List<String> tagList = (q.getTags() != null && !q.getTags().isBlank())
                ? Arrays.stream(q.getTags().split(",")).map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toList())
                : List.of();

        return AdminQuizQuestionResponse.builder()
                .id(q.getId())
                .externalId(q.getExternalId())
                .technology(q.getCategory())
                .level(q.getTargetLevel())
                .questionText(q.getQuestion())
                .answerSummary(q.getAnswerSummary())
                .answerDetail(q.getAnswerDetail())
                .codeExamples(q.getCodeExamples())
                .targetPositions(q.getTargetPositions())
                .tags(tagList)
                .createdAt(q.getCreatedAt())
                .build();
    }
}
