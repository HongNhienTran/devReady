package com.devready.learning.flashcard.service.impl;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.flashcard.dto.request.FinishStudySessionRequest;
import com.devready.learning.flashcard.dto.request.SaveStudyProgressRequest;
import com.devready.learning.flashcard.dto.request.StartStudySessionRequest;
import com.devready.learning.flashcard.dto.request.SubmitFlashcardRatingRequest;
import com.devready.learning.flashcard.dto.response.FlashcardFilterOptionsResponse;
import com.devready.learning.flashcard.dto.response.FlashcardItemResponse;
import com.devready.learning.flashcard.dto.response.FlashcardSetResponse;
import com.devready.learning.flashcard.dto.response.StudySessionProgressResponse;
import com.devready.learning.flashcard.dto.response.StudySessionSummaryResponse;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.entity.FlashcardAttempt;
import com.devready.learning.flashcard.entity.FlashcardAttemptItem;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.flashcard.repository.FlashcardAttemptItemRepository;
import com.devready.learning.flashcard.repository.FlashcardAttemptRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import com.devready.learning.flashcard.service.FlashcardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FlashcardServiceImpl implements FlashcardService {

    private final FlashcardSetRepository flashcardSetRepository;
    private final FlashcardRepository flashcardRepository;
    private final FlashcardAttemptRepository flashcardAttemptRepository;
    private final FlashcardAttemptItemRepository flashcardAttemptItemRepository;

    @Override
    public Page<FlashcardSetResponse> getFlashcardSets(UUID candidateId, List<String> technology, String level, List<String> position,
                                                     String status, Pageable pageable) {
        return searchFlashcardSets(candidateId, null, technology, level, position, status, pageable);
    }

    @Override
    public Page<FlashcardSetResponse> searchFlashcardSets(UUID candidateId, String search, List<String> technology, String level,
                                                          List<String> position, String status, Pageable pageable) {
        String keyword = search == null ? "" : search.trim().toLowerCase();
        Specification<FlashcardSet> spec = (root, query, cb) -> {
            List<Predicate> predicates = new java.util.ArrayList<>();

            if (!keyword.isEmpty()) {
                String escaped = keyword.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                String pattern = "%" + escaped + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern, '\\'),
                        cb.like(cb.lower(cb.coalesce(root.<String>get("topic"), "")), pattern, '\\')));
            }

            if (technology != null && !technology.isEmpty()) {
                List<String> cleanTechnologies = technology.stream()
                        .filter(t -> t != null && !t.isBlank())
                        .map(t -> t.trim())
                        .distinct()
                        .toList();
                if (!cleanTechnologies.isEmpty()) {
                    List<Predicate> technologyPredicates = cleanTechnologies.stream()
                            .map(t -> cb.equal(cb.lower(root.get("topic")), t.toLowerCase()))
                            .toList();
                    predicates.add(cb.or(technologyPredicates.toArray(new Predicate[0])));
                }
            }

            if (position != null && !position.isEmpty()) {
                List<String> cleanPositions = position.stream()
                        .filter(p -> p != null && !p.isBlank())
                        .map(p -> p.trim())
                        .distinct()
                        .toList();
                if (!cleanPositions.isEmpty()) {
                    List<Predicate> positionPredicates = cleanPositions.stream()
                            .map(p -> cb.equal(cb.lower(root.get("targetPosition")), p.toLowerCase()))
                            .toList();
                    predicates.add(cb.or(positionPredicates.toArray(new Predicate[0])));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<FlashcardSet> sets = flashcardSetRepository.findAll(spec, pageable);
        return sets.map(set -> buildSetSummary(candidateId, set));
    }

    @Override
    public FlashcardFilterOptionsResponse getFilterOptions() {
        List<String> technologies = flashcardSetRepository.findDistinctTopics().stream()
                .filter(topic -> topic != null && !topic.isBlank())
                .distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();

        List<String> positions = flashcardSetRepository.findDistinctTargetPositions().stream()
                .filter(position -> position != null && !position.isBlank())
                .distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();

        return FlashcardFilterOptionsResponse.builder()
                .technologies(technologies)
                .positions(positions)
                .build();
    }

    @Override
        public FlashcardSetResponse getFlashcardSetDetail(UUID candidateId, Long setId) {
        FlashcardSet set = flashcardSetRepository.findById(setId)
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ thẻ ghi nhớ với ID: " + setId));
        FlashcardSetResponse summary = buildSetSummary(candidateId, set);
        summary.setCards(getCardsForSet(setId, candidateId));
        return summary;
    }

    @Override
    @Transactional
    public FlashcardSetResponse startStudySession(UUID candidateId, StartStudySessionRequest request) {
        FlashcardSet set = flashcardSetRepository.findById(request.getFlashcardSetId())
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ thẻ ghi nhớ với ID: " + request.getFlashcardSetId()));

        FlashcardAttempt attempt = flashcardAttemptRepository
                .findByCandidateIdAndFlashcardSetIdAndStatus(candidateId, set.getId(), AttemptStatus.IN_PROGRESS)
                .stream()
                .findFirst()
                .orElseGet(() -> flashcardAttemptRepository.save(FlashcardAttempt.builder()
                        .candidateId(candidateId)
                        .flashcardSetId(set.getId())
                        .startedAt(Instant.now())
                        .status(AttemptStatus.IN_PROGRESS)
                        .build()));

        List<FlashcardItemResponse> orderedCards = getCardsForSet(set.getId(), candidateId);
        orderedCards.sort(Comparator.comparing((FlashcardItemResponse card) -> Boolean.TRUE.equals(card.isDifficult()) ? 0 : 1));

        FlashcardSetResponse response = buildSetSummary(candidateId, set);
        response.setAttemptId(attempt.getId());
        response.setAttemptStatus(attempt.getStatus().name());
        response.setLastFlashcard(attempt.getLastFlashcard());
        response.setViewedFlashcardIds(getViewedFlashcardIds(attempt.getId()));
        response.setCards(orderedCards);
        response.setStatus(AttemptStatus.IN_PROGRESS.name());
        return response;
    }

        @Override
        @Transactional
        public void saveStudyProgress(UUID candidateId, SaveStudyProgressRequest request) {
                FlashcardAttempt attempt = flashcardAttemptRepository.findByIdAndCandidateId(request.getAttemptId(), candidateId)
                                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Attempt không tồn tại hoặc không thuộc về ứng viên hiện tại"));

                if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
                        throw new BusinessException(ErrorCode.INVALID_INPUT, "Attempt đã kết thúc, không thể lưu tiến độ");
                }

                Flashcard flashcard = flashcardRepository.findByIdAndSetId(request.getFlashcardId(), attempt.getFlashcardSetId())
                                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Flashcard không thuộc bộ flashcard của attempt"));

                findOrCreateAttemptItem(attempt.getId(), flashcard.getId(), Boolean.FALSE);

                attempt.setLastFlashcard(flashcard.getId());
                flashcardAttemptRepository.save(attempt);
        }

    @Override
    @Transactional
    public FlashcardSetResponse rateCard(UUID candidateId, SubmitFlashcardRatingRequest request) {
        FlashcardAttempt attempt = flashcardAttemptRepository.findByIdAndCandidateId(request.getAttemptId(), candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Attempt không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Attempt đã kết thúc, không thể đánh giá thêm");
        }

        Flashcard flashcard = flashcardRepository.findByIdAndSetId(request.getFlashcardId(), attempt.getFlashcardSetId())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Flashcard không thuộc bộ flashcard của attempt"));

        FlashcardAttemptItem item = findOrCreateAttemptItem(attempt.getId(), flashcard.getId(), request.getIsDifficult());
        item.setIsDifficult(request.getIsDifficult());
        flashcardAttemptItemRepository.save(item);

        attempt.setLastFlashcard(flashcard.getId());
        flashcardAttemptRepository.save(attempt);

        FlashcardSet set = flashcardSetRepository.findById(attempt.getFlashcardSetId())
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ thẻ ghi nhớ với ID: " + attempt.getFlashcardSetId()));
        FlashcardSetResponse response = buildSetSummary(candidateId, set);
        response.setAttemptId(attempt.getId());
        response.setAttemptStatus(attempt.getStatus().name());
        response.setCards(getCardsForSet(set.getId(), candidateId));
        return response;
    }

    @Override
    @Transactional
    public StudySessionSummaryResponse finishStudySession(UUID candidateId, FinishStudySessionRequest request) {
        FlashcardAttempt attempt = flashcardAttemptRepository.findByIdAndCandidateId(request.getAttemptId(), candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Attempt không tồn tại hoặc không thuộc về ứng viên hiện tại"));

        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Attempt không còn ở trạng thái đang học");
        }

        Map<Long, FlashcardAttemptItem> itemsByFlashcardId = flashcardAttemptItemRepository.findByAttemptId(attempt.getId())
                .stream()
                .collect(Collectors.toMap(
                        FlashcardAttemptItem::getFlashcardId,
                        item -> item,
                        (first, ignored) -> first));
        List<Long> viewedFlashcardIds = request.getViewedFlashcardIds() == null
                ? List.of()
                : request.getViewedFlashcardIds().stream().distinct().toList();

        for (Long flashcardId : viewedFlashcardIds) {
            Flashcard flashcard = flashcardRepository.findByIdAndSetId(flashcardId, attempt.getFlashcardSetId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Flashcard không thuộc bộ flashcard của attempt"));

                        itemsByFlashcardId.computeIfAbsent(flashcard.getId(), id -> findOrCreateAttemptItem(
                                        attempt.getId(), id, Boolean.FALSE));
        }

                List<FlashcardAttemptItem> items = new ArrayList<>(itemsByFlashcardId.values());
        long masteredCount = items.stream().filter(item -> Boolean.FALSE.equals(item.getIsDifficult())).count();
        long difficultCount = items.stream().filter(item -> Boolean.TRUE.equals(item.getIsDifficult())).count();

        attempt.setStatus(AttemptStatus.COMPLETED);
        attempt.setCompletedAt(Instant.now());
        flashcardAttemptRepository.save(attempt);

        return StudySessionSummaryResponse.builder()
                .attemptId(attempt.getId())
                .totalStudied((int) items.size())
                .masteredCount((int) masteredCount)
                .difficultCount((int) difficultCount)
                .build();
    }

    @Override
        public StudySessionProgressResponse getStudyProgress(UUID candidateId, Long setId) {
        FlashcardSet set = flashcardSetRepository.findById(setId)
                .orElseThrow(() -> new BusinessException(ErrorCode.FLASHCARD_SET_NOT_FOUND, "Không tìm thấy bộ thẻ ghi nhớ với ID: " + setId));

        long totalCards = flashcardRepository.countBySetId(set.getId());
        long masteredCards = flashcardAttemptRepository.countMasteredCardsByCandidateAndSet(candidateId, set.getId());
        long difficultCards = flashcardAttemptRepository.countDifficultCardsByCandidateAndSet(candidateId, set.getId());

        return StudySessionProgressResponse.builder()
                .totalCards((int) totalCards)
                .masteredCards((int) masteredCards)
                .difficultCards((int) difficultCards)
                .status(determineStatus(candidateId, set.getId()))
                .build();
    }

    @Override
        public List<FlashcardItemResponse> getCardsForAttempt(UUID candidateId, Long attemptId) {
        FlashcardAttempt attempt = flashcardAttemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_INPUT, "Attempt không tồn tại hoặc không thuộc về ứng viên hiện tại"));
        return getCardsForSet(attempt.getFlashcardSetId(), candidateId);
    }

    private FlashcardSetResponse buildSetSummary(UUID candidateId, FlashcardSet set) {
        int totalCards = (int) flashcardRepository.countBySetId(set.getId());
        int masteredCards = (int) flashcardAttemptRepository.countMasteredCardsByCandidateAndSet(candidateId, set.getId());
        int difficultCards = (int) flashcardAttemptRepository.countDifficultCardsByCandidateAndSet(candidateId, set.getId());
        Instant lastStudiedAt = flashcardAttemptRepository.findByCandidateIdAndFlashcardSetIdOrderByStartedAtDesc(candidateId, set.getId())
                .stream()
                .findFirst()
                .map(FlashcardAttempt::getStartedAt)
                .orElse(null);
        String status = determineStatus(candidateId, set.getId());
        return FlashcardSetResponse.fromEntity(set, totalCards, masteredCards, difficultCards, status, lastStudiedAt);
    }

        private List<FlashcardItemResponse> getCardsForSet(Long setId, UUID candidateId) {
        List<Flashcard> cards = flashcardRepository.findBySetIdOrderBySortOrderAsc(setId);
        Long attemptId = flashcardAttemptRepository.findByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, AttemptStatus.IN_PROGRESS)
                .stream().findFirst().map(FlashcardAttempt::getId).orElse(null);

        Map<Long, Boolean> difficultMap = (attemptId == null)
                ? Map.of()
                : flashcardAttemptItemRepository.findByAttemptId(attemptId).stream()
                        .collect(Collectors.toMap(FlashcardAttemptItem::getFlashcardId, FlashcardAttemptItem::getIsDifficult, (a, b) -> b));

        return cards.stream()
                .map(card -> {
                    FlashcardItemResponse response = FlashcardItemResponse.fromEntity(card);
                    response.setDifficult(Boolean.TRUE.equals(difficultMap.get(card.getId())));
                    return response;
                })
                .collect(Collectors.toList());
    }

        private List<Long> getViewedFlashcardIds(Long attemptId) {
                return flashcardAttemptItemRepository.findByAttemptId(attemptId).stream()
                                .map(FlashcardAttemptItem::getFlashcardId)
                                .toList();
        }

        private FlashcardAttemptItem findOrCreateAttemptItem(Long attemptId, Long flashcardId, Boolean isDifficult) {
                return flashcardAttemptItemRepository.findByAttemptIdAndFlashcardId(attemptId, flashcardId)
                                .orElseGet(() -> flashcardAttemptItemRepository.save(FlashcardAttemptItem.builder()
                                                .attemptId(attemptId)
                                                .flashcardId(flashcardId)
                                                .isDifficult(isDifficult)
                                                .build()));
        }

        private String determineStatus(UUID candidateId, Long setId) {
        long completedAttempts = flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, AttemptStatus.COMPLETED);
        if (completedAttempts > 0) return "COMPLETED";
        long inProgressAttempts = flashcardAttemptRepository.countByCandidateIdAndFlashcardSetIdAndStatus(candidateId, setId, AttemptStatus.IN_PROGRESS);
        if (inProgressAttempts > 0) return "IN_PROGRESS";
        return "NEW";
    }
}
