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
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.flashcard.enums.FlashcardSetSort;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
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

    private static final List<String> IMPORT_HEADERS = List.of("Tên bộ flashcard", "Chủ đề", "Vị trí mục tiêu",
            "Thuật ngữ", "Định nghĩa");

    private final FlashcardRepository flashcardRepository;
    private final FlashcardAttemptRepository flashcardAttemptRepository;
    private final FlashcardSetRepository flashcardSetRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizOptionRepository quizOptionRepository;
    private final QuizRepository quizRepository;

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
                        errors.add(
                                error(1, IMPORT_HEADERS.get(i), "Header phải đúng là '" + IMPORT_HEADERS.get(i) + "'"));
                    }
                }
                if (errors.isEmpty()) {
                    for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                        Row row = sheet.getRow(i);
                        if (row == null || isBlankRow(row))
                            continue;
                        ImportRow item = new ImportRow(i + 1, cellText(row, 0), cellText(row, 1), cellText(row, 2),
                                cellText(row, 3), cellText(row, 4));
                        validateRow(item, errors);
                        rows.add(item);
                    }
                }
            }
        } catch (Exception ex) {
            errors.add(error(0, "File", "Không thể đọc file Excel: " + ex.getMessage()));
        }
        if (rows.isEmpty() && errors.isEmpty())
            errors.add(error(0, "File", "Không tìm thấy dòng dữ liệu hợp lệ"));

        Map<SetKey, List<ImportRow>> grouped = new LinkedHashMap<>();
        for (ImportRow row : rows)
            grouped.computeIfAbsent(new SetKey(row.title, row.topic, row.position), ignored -> new ArrayList<>())
                    .add(row);
        for (Map.Entry<SetKey, List<ImportRow>> entry : grouped.entrySet()) {
            Set<String> terms = new HashSet<>();
            for (ImportRow row : entry.getValue()) {
                if (!terms.add(row.term.toLowerCase(Locale.ROOT))) {
                    errors.add(error(row.row, "Thuật ngữ", "Thuật ngữ bị trùng trong cùng một bộ flashcard"));
                }
            }
            if (flashcardSetRepository.existsByTitleIgnoreCase(entry.getKey().title)) {
                errors.add(error(entry.getValue().get(0).row, "Tên bộ flashcard",
                        "Bộ flashcard đã tồn tại trong hệ thống"));
            }
        }
        if (!errors.isEmpty())
            throw new FlashcardImportValidationException(errors);

        int cardCount = 0;
        for (Map.Entry<SetKey, List<ImportRow>> entry : grouped.entrySet()) {
            FlashcardSet set = flashcardSetRepository.save(FlashcardSet.builder()
                    .title(entry.getKey().title).topic(entry.getKey().topic).targetPosition(entry.getKey().position)
                    .total(entry.getValue().size()).build());
            List<Flashcard> cards = new ArrayList<>();
            for (int i = 0; i < entry.getValue().size(); i++) {
                ImportRow row = entry.getValue().get(i);
                cards.add(Flashcard.builder().setId(set.getId()).flashcardSet(set).term(row.term)
                        .definition(row.definition).sortOrder(i + 1).build());
            }
            flashcardRepository.saveAll(cards);
            cardCount += cards.size();
        }
        return FlashcardImportResponse.builder().setsCreated(grouped.size()).flashcardsCreated(cardCount)
                .errors(List.of()).build();
    }

    private void validateRow(ImportRow row, List<FlashcardImportResponse.ValidationError> errors) {
        if (row.title.isBlank())
            errors.add(error(row.row, "Tên bộ flashcard", "Tên bộ flashcard không được để trống"));
        if (row.title.length() > 255)
            errors.add(error(row.row, "Tên bộ flashcard", "Tên bộ flashcard không được vượt quá 255 ký tự"));
        if (row.topic.length() > 255)
            errors.add(error(row.row, "Chủ đề", "Chủ đề không được vượt quá 255 ký tự"));
        if (row.position.length() > 255)
            errors.add(error(row.row, "Vị trí mục tiêu", "Vị trí mục tiêu không được vượt quá 255 ký tự"));
        if (row.term.isBlank())
            errors.add(error(row.row, "Thuật ngữ", "Thuật ngữ không được để trống"));
        if (row.definition.isBlank())
            errors.add(error(row.row, "Định nghĩa", "Định nghĩa không được để trống"));
    }

    private FlashcardImportResponse.ValidationError error(int row, String column, String message) {
        return FlashcardImportResponse.ValidationError.builder().row(row).column(column).message(message).build();
    }

    private String cellText(Row row, int index) {
        if (row == null || row.getCell(index) == null)
            return "";
        return new DataFormatter().formatCellValue(row.getCell(index)).trim();
    }

    private boolean isBlankRow(Row row) {
        for (int i = 0; i < IMPORT_HEADERS.size(); i++)
            if (!cellText(row, i).isBlank())
                return false;
        return true;
    }

    private record ImportRow(int row, String title, String topic, String position, String term, String definition) {
    }

    private record SetKey(String title, String topic, String position) {
    }

    // ==========================================
    // FLASHCARD SETS (QUẢN LÝ THEO BỘ - TỐI THIỂU 5 THẺ)
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<AdminFlashcardSetResponse> getFlashcardSets(String search, String topic, String position, String sort,
            Pageable pageable) {
        // Parse sort parameter and create proper Pageable with Sort
        FlashcardSetSort sortOption = FlashcardSetSort.fromString(sort != null ? sort : "NEWEST");
        Pageable sortedPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                sortOption.toSpringSort());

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
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND,
                        "Không tìm thấy bộ flashcard với ID: " + id));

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
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Tên bộ flashcard '" + request.getTitle().trim() + "' đã tồn tại trong hệ thống");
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
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND,
                        "Không tìm thấy bộ flashcard với ID: " + id));

        if (request.getCards() == null || request.getCards().size() < 5) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Mỗi bộ flashcard phải có tối thiểu 5 thẻ (hiện có: " +
                    (request.getCards() == null ? 0 : request.getCards().size()) + " thẻ)");
        }

        if (flashcardSetRepository.existsByTitleIgnoreCaseAndIdNot(request.getTitle().trim(), id)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Tên bộ flashcard '" + request.getTitle().trim() + "' đã tồn tại trong hệ thống");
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
            Join<Flashcard, FlashcardSet> setJoin = root.join("flashcardSet", JoinType.LEFT);

            if (tech != null && !tech.isBlank() && !"ALL".equalsIgnoreCase(tech)) {
                predicates.add(cb.equal(cb.lower(setJoin.get("topic")), tech.toLowerCase().trim()));
            }

            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Flashcard> cardPage = flashcardRepository.findAll(spec, pageable);

        List<AdminFlashcardResponse> responses = cardPage.getContent().stream()
                .map(this::mapToFlashcardResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, cardPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminFlashcardResponse getFlashcard(Long id) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ Flashcard với ID: " + id));
        return mapToFlashcardResponse(card);
    }

    @Override
    @Transactional
    public AdminFlashcardResponse createFlashcard(AdminFlashcardRequest request) {
        FlashcardSet set = null;
        if (request.getSetId() != null) {
            set = flashcardSetRepository.findById(request.getSetId())
                    .orElseThrow(
                            () -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ thẻ"));
        }

        String front = request.getFrontQuestion() != null ? request.getFrontQuestion().trim() : "";
        String back = request.getBackAnswer() != null ? request.getBackAnswer().trim() : "";

        // Tạo thẻ flashcard lẻ: nếu không truyền setId thì setId = null, không gán tùy tiện
        Flashcard card = Flashcard.builder()
                .setId(set != null ? set.getId() : null)
                .flashcardSet(set)
                .term(front)
                .definition(back)
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .build();

        Flashcard saved = flashcardRepository.save(card);

        if (set != null) {
            set.setTotal((int) flashcardRepository.countBySetId(set.getId()));
            flashcardSetRepository.save(set);
        }

        return mapToFlashcardResponse(saved, request.getTechnology(), request.getTargetPosition());
    }

    @Override
    @Transactional
    public AdminFlashcardResponse updateFlashcard(Long id, AdminFlashcardRequest request) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ Flashcard với ID: " + id));

        if (request.getFrontQuestion() != null) {
            card.setTerm(request.getFrontQuestion().trim());
        }
        if (request.getBackAnswer() != null) {
            card.setDefinition(request.getBackAnswer().trim());
        }
        if (request.getSortOrder() != null) {
            card.setSortOrder(request.getSortOrder());
        }

        Flashcard updated = flashcardRepository.save(card);
        return mapToFlashcardResponse(updated, request.getTechnology(), request.getTargetPosition());
    }

    @Override
    @Transactional
    public void deleteFlashcard(Long id) {
        Flashcard card = flashcardRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy thẻ Flashcard"));

        Long setId = card.getSetId();
        flashcardRepository.delete(card);

        if (setId != null) {
            flashcardSetRepository.findById(setId).ifPresent(s -> {
                s.setTotal((int) flashcardRepository.countBySetId(setId));
                flashcardSetRepository.save(s);
            });
        }
    }

    // ==========================================
    // QUIZZES & QUESTION BANK (QuizQuestion & QuizOption)
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<AdminQuizQuestionResponse> getQuizQuestions(
            String search,
            String tech,
            String level,
            String position,
            Pageable pageable
    ) {
        Specification<QuizQuestion> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            boolean hasSearch = search != null && !search.isBlank();
            boolean hasTech = tech != null && !tech.isBlank() && !"ALL".equalsIgnoreCase(tech);
            boolean hasLevel = level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level);
            boolean hasPosition = position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position);

            if (hasSearch) {
                String[] tokens = search.trim().toLowerCase().split("\\s+");
                for (String kw : tokens) {
                    if (kw.isBlank()) continue;
                    String pattern = "%" + kw.replace("%", "\\%").replace("_", "\\_") + "%";

                    Subquery<Long> topicSubquery = query.subquery(Long.class);
                    Root<Quiz> topicQuizRoot = topicSubquery.from(Quiz.class);
                    topicSubquery.select(topicQuizRoot.get("id"));
                    topicSubquery.where(cb.like(cb.lower(topicQuizRoot.get("topic")), pattern, '\\'));

                    predicates.add(cb.or(
                            cb.like(cb.lower(root.get("content")), pattern, '\\'),
                            cb.like(cb.lower(root.get("answerSummary")), pattern, '\\'),
                            root.get("quizId").in(topicSubquery)
                    ));
                }
            }

            if (hasTech || hasLevel || hasPosition) {
                Subquery<Long> subquery = query.subquery(Long.class);
                Root<Quiz> quizRoot = subquery.from(Quiz.class);
                subquery.select(quizRoot.get("id"));

                List<Predicate> quizPredicates = new ArrayList<>();
                if (hasTech) {
                    quizPredicates.add(cb.equal(cb.lower(quizRoot.get("topic")), tech.toLowerCase().trim()));
                }
                if (hasLevel) {
                    quizPredicates.add(cb.equal(cb.lower(quizRoot.get("level")), level.toLowerCase().trim()));
                }
                if (hasPosition) {
                    quizPredicates.add(cb.equal(
                            cb.upper(quizRoot.get("targetPosition").as(String.class)),
                            position.trim().toUpperCase()
                    ));
                }
                subquery.where(quizPredicates.toArray(new Predicate[0]));
                predicates.add(root.get("quizId").in(subquery));
            }

            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<QuizQuestion> questionPage = quizQuestionRepository.findAll(spec, pageable);
        List<QuizQuestion> questions = questionPage.getContent();
        if (questions.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }

        List<Long> questionIds = questions.stream().map(QuizQuestion::getId).toList();
        List<QuizOption> allOptions = quizOptionRepository.findByQuestionIdInOrderByOrderIndexAsc(questionIds);
        Map<Long, List<QuizOption>> optionsByQuestionId = allOptions.stream()
                .collect(Collectors.groupingBy(QuizOption::getQuestionId));

        List<Long> quizIds = questions.stream().map(QuizQuestion::getQuizId).filter(Objects::nonNull).distinct()
                .toList();
        Map<Long, Quiz> quizMap = quizRepository.findAllById(quizIds).stream()
                .collect(Collectors.toMap(Quiz::getId, java.util.function.Function.identity(), (a, b) -> a));

        List<AdminQuizQuestionResponse> responses = questions.stream()
                .map(q -> mapQuizQuestionToResponse(q, optionsByQuestionId.getOrDefault(q.getId(), List.of()),
                        q.getQuizId() != null ? quizMap.get(q.getQuizId()) : null))
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, questionPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminQuizQuestionResponse getQuizQuestion(Long id) {
        QuizQuestion q = quizQuestionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + id));
        List<QuizOption> opts = quizOptionRepository.findByQuestionIdOrderByOrderIndexAsc(id);
        Quiz quiz = q.getQuizId() != null ? quizRepository.findById(q.getQuizId()).orElse(null) : null;
        return mapQuizQuestionToResponse(q, opts, quiz);
    }

    @Override
    @Transactional
    public AdminQuizQuestionResponse createQuizQuestion(AdminQuizQuestionRequest request) {
        String tech = request.getTechnology() != null ? request.getTechnology().trim() : "JavaScript";
        String level = request.getLevel() != null ? request.getLevel().trim() : "INTERN";
        String targetPos = request.getTargetPositions() != null ? request.getTargetPositions().trim()
                : "FRONTEND_DEVELOPER";

        String answerSummary = request.getAnswerSummary() != null && !request.getAnswerSummary().isBlank()
                ? request.getAnswerSummary().trim()
                : (request.getExplanation() != null && !request.getExplanation().isBlank()
                        ? request.getExplanation().trim()
                        : null);

        // Tạo câu hỏi lẻ không gán quiz_id (quiz_id = null)
        QuizQuestion q = QuizQuestion.builder()
                .quizId(null)
                .content(request.getQuestionText().trim())
                .codeSnippet(request.getCodeSnippet() != null && !request.getCodeSnippet().isBlank()
                        ? request.getCodeSnippet()
                        : null)
                .answerSummary(answerSummary)
                .orderIndex(1)
                .build();
        QuizQuestion savedQ = quizQuestionRepository.save(q);

        List<QuizOption> savedOptions = new ArrayList<>();
        if (request.getOptions() != null && !request.getOptions().isEmpty()) {
            for (int i = 0; i < request.getOptions().size(); i++) {
                String optContent = request.getOptions().get(i);
                boolean isCorrect = request.getCorrectOptionIndex() != null && request.getCorrectOptionIndex() == i;
                QuizOption opt = new QuizOption(null, savedQ.getId(), optContent, isCorrect, i + 1, null);
                savedOptions.add(quizOptionRepository.save(opt));
            }
        }

        return mapQuizQuestionToResponse(savedQ, savedOptions, null, tech, level, targetPos);
    }

    @Override
    @Transactional
    public AdminQuizQuestionResponse updateQuizQuestion(Long id, AdminQuizQuestionRequest request) {
        QuizQuestion q = quizQuestionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + id));

        if (request.getQuestionText() != null)
            q.setContent(request.getQuestionText().trim());
        if (request.getCodeSnippet() != null)
            q.setCodeSnippet(request.getCodeSnippet());
        if (request.getAnswerSummary() != null && !request.getAnswerSummary().isBlank()) {
            q.setAnswerSummary(request.getAnswerSummary().trim());
        } else if (request.getExplanation() != null && !request.getExplanation().isBlank()) {
            q.setAnswerSummary(request.getExplanation().trim());
        }
        quizQuestionRepository.save(q);

        Quiz parentQuiz = null;
        if (q.getQuizId() != null) {
            parentQuiz = quizRepository.findById(q.getQuizId()).orElse(null);
        }

        List<QuizOption> existingOpts = quizOptionRepository.findByQuestionIdOrderByOrderIndexAsc(id);
        if (request.getOptions() != null && !request.getOptions().isEmpty()) {
            quizOptionRepository.deleteAll(existingOpts);
            existingOpts.clear();
            for (int i = 0; i < request.getOptions().size(); i++) {
                String optContent = request.getOptions().get(i);
                boolean isCorrect = request.getCorrectOptionIndex() != null && request.getCorrectOptionIndex() == i;
                QuizOption opt = new QuizOption(null, id, optContent, isCorrect, i + 1, null);
                existingOpts.add(quizOptionRepository.save(opt));
            }
        }

        return mapQuizQuestionToResponse(q, existingOpts, parentQuiz, request.getTechnology(), request.getLevel(),
                request.getTargetPositions());
    }

    @Override
    @Transactional
    public void deleteQuizQuestion(Long id) {
        QuizQuestion q = quizQuestionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + id));
        Long quizId = q.getQuizId();
        List<QuizOption> opts = quizOptionRepository.findByQuestionIdOrderByOrderIndexAsc(id);
        quizOptionRepository.deleteAll(opts);
        quizQuestionRepository.delete(q);

        if (quizId != null) {
            quizRepository.findById(quizId).ifPresent(quiz -> {
                quiz.setTotalQuestions((int) quizQuestionRepository.countByQuizId(quizId));
                quizRepository.save(quiz);
            });
        }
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
        return mapToFlashcardResponse(card, null, null);
    }

    private AdminFlashcardResponse mapToFlashcardResponse(Flashcard card, String fallbackTech, String fallbackPos) {
        FlashcardSet set = card.getFlashcardSet();
        if (set == null && card.getSetId() != null) {
            set = flashcardSetRepository.findById(card.getSetId()).orElse(null);
        }

        String technology = set != null && set.getTopic() != null ? set.getTopic()
                : (fallbackTech != null && !fallbackTech.isBlank() ? fallbackTech : "Chung");
        String targetPos = set != null && set.getTargetPosition() != null ? set.getTargetPosition()
                : (fallbackPos != null && !fallbackPos.isBlank() ? fallbackPos : "ALL");

        return AdminFlashcardResponse.builder()
                .id(card.getId())
                .setId(card.getSetId())
                .setTitle(set != null ? set.getTitle() : "")
                .technology(technology)
                .targetPosition(targetPos)
                .level("ALL")
                .frontQuestion(card.getTerm())
                .backAnswer(card.getDefinition())
                .sortOrder(card.getSortOrder())
                .createdAt(Instant.now())
                .build();
    }

    private AdminQuizQuestionResponse mapQuizQuestionToResponse(QuizQuestion q, List<QuizOption> options, Quiz quiz) {
        return mapQuizQuestionToResponse(q, options, quiz, null, null, null);
    }

    private AdminQuizQuestionResponse mapQuizQuestionToResponse(QuizQuestion q, List<QuizOption> options, Quiz quiz,
            String fallbackTech, String fallbackLevel, String fallbackPos) {
        if (quiz == null && q.getQuizId() != null) {
            quiz = quizRepository.findById(q.getQuizId()).orElse(null);
        }

        List<AdminQuizQuestionResponse.QuizOptionItemDto> optionDtos = options.stream()
                .map(opt -> AdminQuizQuestionResponse.QuizOptionItemDto.builder()
                        .id(opt.getId())
                        .content(opt.getContent())
                        .isCorrect(opt.getIsCorrect())
                        .orderIndex(opt.getOrderIndex())
                        .build())
                .collect(Collectors.toList());

        Integer correctIndex = null;
        for (int i = 0; i < options.size(); i++) {
            if (Boolean.TRUE.equals(options.get(i).getIsCorrect())) {
                correctIndex = i;
                break;
            }
        }

        String technology = quiz != null && quiz.getTopic() != null ? quiz.getTopic()
                : (fallbackTech != null && !fallbackTech.isBlank() ? fallbackTech : "Chung");
        String level = quiz != null && quiz.getLevel() != null ? quiz.getLevel()
                : (fallbackLevel != null && !fallbackLevel.isBlank() ? fallbackLevel : "INTERN");
        String targetPos = quiz != null && quiz.getTargetPosition() != null ? quiz.getTargetPosition().name()
                : (fallbackPos != null && !fallbackPos.isBlank() ? fallbackPos : "FRONTEND_DEVELOPER");

        return AdminQuizQuestionResponse.builder()
                .id(q.getId())
                .quizId(q.getQuizId())
                .technology(technology)
                .level(level)
                .questionText(q.getContent())
                .answerSummary(q.getAnswerSummary())
                .codeSnippet(q.getCodeSnippet())
                .targetPositions(targetPos)
                .options(optionDtos)
                .correctOptionIndex(correctIndex)
                .createdAt(quiz != null ? quiz.getCreatedAt() : Instant.now())
                .build();
    }
}
