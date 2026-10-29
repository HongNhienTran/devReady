package com.devready.admin.service.impl;

import com.devready.admin.dto.request.AdminFlashcardRequest;
import com.devready.admin.dto.request.AdminFlashcardSetRequest;
import com.devready.admin.dto.request.AdminQuizQuestionRequest;
import com.devready.admin.dto.response.AdminFlashcardResponse;
import com.devready.admin.dto.response.AdminFlashcardSetResponse;
import com.devready.admin.dto.response.AdminQuizQuestionResponse;
import com.devready.admin.dto.response.FlashcardImportResponse;
import com.devready.admin.service.AdminLearningService;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.flashcard.enums.FlashcardSetSort;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.apache.poi.ss.usermodel.*;
import com.devready.common.exception.FlashcardImportValidationException;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminLearningServiceImpl implements AdminLearningService {

    private static final List<String> IMPORT_HEADERS = List.of("Tên bộ flashcard", "Chủ đề", "Vị trí mục tiêu", "Thuật ngữ", "Định nghĩa");

    private final FlashcardRepository flashcardRepository;
    private final FlashcardAttemptRepository flashcardAttemptRepository;
    private final FlashcardSetRepository flashcardSetRepository;
    private final InterviewQuestionBankRepository interviewQuestionBankRepository;

    @Override
    @Transactional
    public FlashcardImportResponse importFlashcards(MultipartFile file) {
        List<FlashcardImportResponse.ValidationError> errors = new ArrayList<>();
        if (file == null || file.isEmpty()) {
            errors.add(error(0, "File", "File Excel không được để trống"));
            throw new FlashcardImportValidationException(errors);
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        if (!name.endsWith(".xlsx") && !name.endsWith(".xls")) {
            errors.add(error(0, "File", "Chỉ hỗ trợ file Excel có định dạng .xlsx hoặc .xls"));
            throw new FlashcardImportValidationException(errors);
        }

        List<ImportRow> rows = new ArrayList<>();
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getNumberOfSheets() == 0 ? null : workbook.getSheetAt(0);
            if (sheet == null || sheet.getPhysicalNumberOfRows() < 2) {
                errors.add(error(1, "File", "File Excel phải có header và ít nhất một dòng dữ liệu"));
            } else {
                Row header = sheet.getRow(0);
                for (int i = 0; i < IMPORT_HEADERS.size(); i++) {
                    String actual = cellText(header, i);
                    if (!IMPORT_HEADERS.get(i).equals(actual)) {
                        errors.add(error(1, IMPORT_HEADERS.get(i), "Header phải đúng là '" + IMPORT_HEADERS.get(i) + "'"));
                    }
                }
                if (errors.isEmpty()) {
                    for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                        Row row = sheet.getRow(i);
                        if (row == null || isBlankRow(row)) continue;
                        ImportRow item = new ImportRow(i + 1, cellText(row, 0), cellText(row, 1), cellText(row, 2), cellText(row, 3), cellText(row, 4));
                        validateRow(item, errors);
                        rows.add(item);
                    }
                }
            }
        } catch (Exception ex) {
            errors.add(error(0, "File", "Không thể đọc file Excel: " + ex.getMessage()));
        }
        if (rows.isEmpty() && errors.isEmpty()) errors.add(error(0, "File", "Không tìm thấy dòng dữ liệu hợp lệ"));

        Map<SetKey, List<ImportRow>> grouped = new LinkedHashMap<>();
        for (ImportRow row : rows) grouped.computeIfAbsent(new SetKey(row.title, row.topic, row.position), ignored -> new ArrayList<>()).add(row);
        for (Map.Entry<SetKey, List<ImportRow>> entry : grouped.entrySet()) {
            Set<String> terms = new HashSet<>();
            for (ImportRow row : entry.getValue()) {
                if (!terms.add(row.term.toLowerCase(Locale.ROOT))) {
                    errors.add(error(row.row, "Thuật ngữ", "Thuật ngữ bị trùng trong cùng một bộ flashcard"));
                }
            }
            if (flashcardSetRepository.existsByTitleIgnoreCase(entry.getKey().title)) {
                errors.add(error(entry.getValue().get(0).row, "Tên bộ flashcard", "Bộ flashcard đã tồn tại trong hệ thống"));
            }
        }
        if (!errors.isEmpty()) throw new FlashcardImportValidationException(errors);

        int cardCount = 0;
        for (Map.Entry<SetKey, List<ImportRow>> entry : grouped.entrySet()) {
            FlashcardSet set = flashcardSetRepository.save(FlashcardSet.builder()
                    .title(entry.getKey().title).topic(entry.getKey().topic).targetPosition(entry.getKey().position)
                    .total(entry.getValue().size()).build());
            List<Flashcard> cards = new ArrayList<>();
            for (int i = 0; i < entry.getValue().size(); i++) {
                ImportRow row = entry.getValue().get(i);
                cards.add(Flashcard.builder().setId(set.getId()).flashcardSet(set).term(row.term).definition(row.definition).sortOrder(i + 1).build());
            }
            flashcardRepository.saveAll(cards);
            cardCount += cards.size();
        }
        return FlashcardImportResponse.builder().setsCreated(grouped.size()).flashcardsCreated(cardCount).errors(List.of()).build();
    }

    private void validateRow(ImportRow row, List<FlashcardImportResponse.ValidationError> errors) {
        if (row.title.isBlank()) errors.add(error(row.row, "Tên bộ flashcard", "Tên bộ flashcard không được để trống"));
        if (row.title.length() > 255) errors.add(error(row.row, "Tên bộ flashcard", "Tên bộ flashcard không được vượt quá 255 ký tự"));
        if (row.topic.length() > 255) errors.add(error(row.row, "Chủ đề", "Chủ đề không được vượt quá 255 ký tự"));
        if (row.position.length() > 255) errors.add(error(row.row, "Vị trí mục tiêu", "Vị trí mục tiêu không được vượt quá 255 ký tự"));
        if (row.term.isBlank()) errors.add(error(row.row, "Thuật ngữ", "Thuật ngữ không được để trống"));
        if (row.definition.isBlank()) errors.add(error(row.row, "Định nghĩa", "Định nghĩa không được để trống"));
    }

    private FlashcardImportResponse.ValidationError error(int row, String column, String message) {
        return FlashcardImportResponse.ValidationError.builder().row(row).column(column).message(message).build();
    }

    private String cellText(Row row, int index) {
        if (row == null || row.getCell(index) == null) return "";
        return new DataFormatter().formatCellValue(row.getCell(index)).trim();
    }

    private boolean isBlankRow(Row row) {
        for (int i = 0; i < IMPORT_HEADERS.size(); i++) if (!cellText(row, i).isBlank()) return false;
        return true;
    }

    private record ImportRow(int row, String title, String topic, String position, String term, String definition) {}
    private record SetKey(String title, String topic, String position) {}

    // ==========================================
    // FLASHCARD SETS (QUẢN LÝ THEO BỘ - TỐI THIỂU 5 THẺ)
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<AdminFlashcardSetResponse> getFlashcardSets(String search, String topic, String position, String sort, Pageable pageable) {
        // Parse sort parameter and create proper Pageable with Sort
        FlashcardSetSort sortOption = FlashcardSetSort.fromString(sort != null ? sort : "NEWEST");
        Pageable sortedPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sortOption.toSpringSort());

        Specification<FlashcardSet> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("title")), pattern));
            }

            if (topic != null && !topic.isBlank() && !"ALL".equalsIgnoreCase(topic)) {
                predicates.add(cb.equal(cb.lower(root.get("topic")), topic.toLowerCase().trim()));
            }

            if (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position)) {
                predicates.add(cb.equal(cb.lower(root.get("targetPosition")), position.toLowerCase().trim()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<FlashcardSet> setPage = flashcardSetRepository.findAll(spec, sortedPageable);

        List<AdminFlashcardSetResponse> responses = setPage.getContent().stream()
                .map(s -> mapToFlashcardSetResponse(s, false))
                .collect(Collectors.toList());

        return new PageImpl<>(responses, sortedPageable, setPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public FlashcardFilterOptionsResponse getFlashcardFilterOptions() {
        return FlashcardFilterOptionsResponse.builder()
                .technologies(flashcardSetRepository.findDistinctTopics())
                .positions(flashcardSetRepository.findDistinctTargetPositions())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AdminFlashcardSetResponse getFlashcardSetDetail(Long id) {
        FlashcardSet set = flashcardSetRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ flashcard với ID: " + id));

        return mapToFlashcardSetResponse(set, true);
    }

    @Override
    @Transactional
    public AdminFlashcardSetResponse createFlashcardSet(AdminFlashcardSetRequest request) {
        if (request.getCards() == null || request.getCards().size() < 5) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Mỗi bộ flashcard phải có tối thiểu 5 thẻ (hiện có: " +
                    (request.getCards() == null ? 0 : request.getCards().size()) + " thẻ)");
        }

        if (flashcardSetRepository.existsByTitleIgnoreCase(request.getTitle().trim())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Tên bộ flashcard '" + request.getTitle().trim() + "' đã tồn tại trong hệ thống");
        }

        FlashcardSet set = FlashcardSet.builder()
                .title(request.getTitle().trim())
                .topic(request.getTopic().trim())
                .targetPosition(request.getTargetPosition().trim())
                .total(request.getCards().size())
                .build();

        FlashcardSet savedSet = flashcardSetRepository.save(set);

        List<Flashcard> cardsToSave = new ArrayList<>();
        for (int i = 0; i < request.getCards().size(); i++) {
            AdminFlashcardSetRequest.FlashcardCardItemRequest c = request.getCards().get(i);
            cardsToSave.add(Flashcard.builder()
                    .setId(savedSet.getId())
                    .flashcardSet(savedSet)
                    .term(c.getTerm().trim())
                    .definition(c.getDefinition().trim())
                    .sortOrder(c.getSortOrder() != null ? c.getSortOrder() : (i + 1))
                    .build());
        }

        flashcardRepository.saveAll(cardsToSave);

        return mapToFlashcardSetResponse(savedSet, true);
    }

    @Override
    @Transactional
    public AdminFlashcardSetResponse updateFlashcardSet(Long id, AdminFlashcardSetRequest request) {
        FlashcardSet set = flashcardSetRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ flashcard với ID: " + id));

        if (request.getCards() == null || request.getCards().size() < 5) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Mỗi bộ flashcard phải có tối thiểu 5 thẻ (hiện có: " +
                    (request.getCards() == null ? 0 : request.getCards().size()) + " thẻ)");
        }

        if (flashcardSetRepository.existsByTitleIgnoreCaseAndIdNot(request.getTitle().trim(), id)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Tên bộ flashcard '" + request.getTitle().trim() + "' đã tồn tại trong hệ thống");
        }

        set.setTitle(request.getTitle().trim());
        set.setTopic(request.getTopic().trim());
        set.setTargetPosition(request.getTargetPosition().trim());
        set.setTotal(request.getCards().size());

        flashcardSetRepository.save(set);

        // Xóa các thẻ cũ thuộc set và lưu danh sách thẻ mới
        flashcardRepository.deleteBySetId(id);

        List<Flashcard> cardsToSave = new ArrayList<>();
        for (int i = 0; i < request.getCards().size(); i++) {
            AdminFlashcardSetRequest.FlashcardCardItemRequest c = request.getCards().get(i);
            cardsToSave.add(Flashcard.builder()
                    .setId(set.getId())
                    .flashcardSet(set)
                    .term(c.getTerm().trim())
                    .definition(c.getDefinition().trim())
                    .sortOrder(c.getSortOrder() != null ? c.getSortOrder() : (i + 1))
                    .build());
        }

        flashcardRepository.saveAll(cardsToSave);

        return mapToFlashcardSetResponse(set, true);
    }

    @Override
    @Transactional
    public void deleteFlashcardSet(Long id) {
        FlashcardSet set = flashcardSetRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND,
                        "Không tìm thấy bộ flashcard với ID: " + id));

        long attemptCount = flashcardAttemptRepository.countByFlashcardSetId(set.getId());
        if (attemptCount > 0) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Không thể xóa bộ flashcard đã có lượt tham gia.");
        }

        flashcardRepository.deleteBySetId(id);
        flashcardSetRepository.deleteById(id);
    }

    // ==========================================
    // INDIVIDUAL FLASHCARDS
    // ==========================================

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
                    .targetPosition(request.getTargetPosition() != null ? request.getTargetPosition() : "All")
                    .total(1)
                    .build());
        }

        Flashcard card = Flashcard.builder()
                .setId(set.getId())
                .flashcardSet(set)
                .term(request.getFrontQuestion())
                .definition(request.getBackAnswer())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .build();

        Flashcard saved = flashcardRepository.save(card);
        set.setTotal((int) flashcardRepository.countBySetId(set.getId()));
        flashcardSetRepository.save(set);

        return mapToFlashcardResponse(saved);
    }

    @Override
    @Transactional
    public AdminFlashcardResponse updateFlashcard(Long id, AdminFlashcardRequest request) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ Flashcard"));

        if (request.getFrontQuestion() != null) {
            card.setTerm(request.getFrontQuestion());
        }
        if (request.getBackAnswer() != null) {
            card.setDefinition(request.getBackAnswer());
        }
        if (request.getSortOrder() != null) {
            card.setSortOrder(request.getSortOrder());
        }

        Flashcard updated = flashcardRepository.save(card);
        return mapToFlashcardResponse(updated);
    }

    @Override
    @Transactional
    public void deleteFlashcard(Long id) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ Flashcard"));

        Long setId = card.getSetId();
        flashcardRepository.delete(card);

        flashcardSetRepository.findById(setId).ifPresent(s -> {
            s.setTotal((int) flashcardRepository.countBySetId(setId));
            flashcardSetRepository.save(s);
        });
    }

    // ==========================================
    // QUIZZES & QUESTION BANK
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
                predicates.add(cb.equal(cb.lower(root.get("targetLevel")), level.toLowerCase().trim()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<InterviewQuestionBank> quizPage = interviewQuestionBankRepository.findAll(spec, pageable);

        List<AdminQuizQuestionResponse> responses = quizPage.getContent().stream()
                .map(this::mapToQuizResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, quizPage.getTotalElements());
    }

    @Override
    @Transactional
    public AdminQuizQuestionResponse createQuizQuestion(AdminQuizQuestionRequest request) {
        InterviewQuestionBank q = InterviewQuestionBank.builder()
                .externalId("ADMIN-Q-" + UUID.randomUUID().toString().substring(0, 8))
                .category(request.getTechnology() != null ? request.getTechnology() : "General")
                .targetLevel(request.getLevel() != null ? request.getLevel() : "JUNIOR")
                .question(request.getQuestionText())
                .answerDetail(request.getAnswerDetail() != null ? request.getAnswerDetail() : request.getAnswerSummary())
                .codeExamples(request.getCodeExamples())
                .targetPositions(request.getTargetPositions())
                .tags(request.getTags() != null ? String.join(",", request.getTags()) : "")
                .createdAt(Instant.now())
                .build();

        InterviewQuestionBank saved = interviewQuestionBankRepository.save(q);
        return mapToQuizResponse(saved);
    }

    @Override
    @Transactional
    public AdminQuizQuestionResponse updateQuizQuestion(UUID id, AdminQuizQuestionRequest request) {
        InterviewQuestionBank q = interviewQuestionBankRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi"));

        if (request.getTechnology() != null) q.setCategory(request.getTechnology());
        if (request.getLevel() != null) q.setTargetLevel(request.getLevel());
        if (request.getQuestionText() != null) q.setQuestion(request.getQuestionText());
        if (request.getAnswerDetail() != null) q.setAnswerDetail(request.getAnswerDetail());
        else if (request.getAnswerSummary() != null) q.setAnswerDetail(request.getAnswerSummary());
        if (request.getCodeExamples() != null) q.setCodeExamples(request.getCodeExamples());
        if (request.getTargetPositions() != null) q.setTargetPositions(request.getTargetPositions());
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

    // ==========================================
    // HELPER MAPPERS
    // ==========================================

    private AdminFlashcardSetResponse mapToFlashcardSetResponse(FlashcardSet set, boolean includeCards) {
        List<AdminFlashcardSetResponse.FlashcardCardDto> cardDtos = null;

        if (includeCards) {
            List<Flashcard> cards = flashcardRepository.findBySetIdOrderBySortOrderAsc(set.getId());
            cardDtos = cards.stream()
                    .map(c -> AdminFlashcardSetResponse.FlashcardCardDto.builder()
                            .id(c.getId())
                            .term(c.getTerm())
                            .definition(c.getDefinition())
                            .sortOrder(c.getSortOrder())
                            .build())
                    .collect(Collectors.toList());
        }

        int totalCount = set.getTotal() != null ? set.getTotal() : (int) flashcardRepository.countBySetId(set.getId());

        return AdminFlashcardSetResponse.builder()
                .id(set.getId())
                .title(set.getTitle())
                .topic(set.getTopic())
                .targetPosition(set.getTargetPosition())
                .total(totalCount)
                .attemptCount(flashcardAttemptRepository.countByFlashcardSetId(set.getId()))
                .flashcards(cardDtos)
                .build();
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
                .answerSummary(q.getAnswerDetail())
                .answerDetail(q.getAnswerDetail())
                .codeExamples(q.getCodeExamples())
                .codeSnippet(q.getCodeExamples())
                .targetPositions(q.getTargetPositions())
                .tags(tagList)
                .createdAt(q.getCreatedAt())
                .build();
    }
}
