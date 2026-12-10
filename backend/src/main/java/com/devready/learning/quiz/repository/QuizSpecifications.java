package com.devready.learning.quiz.repository;

import com.devready.common.enums.Position;
import com.devready.learning.enums.AttemptStatus;
import com.devready.learning.quiz.dto.request.QuizFilterRequest;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.enums.QuizAttemptFilter;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

/**
 * Xây dựng Specification lọc Quiz đang hoạt động theo search, topic, vị trí, level và trạng thái làm bài.
 */
public final class QuizSpecifications {

    private QuizSpecifications() {
    }

    public static Specification<Quiz> fromFilter(QuizFilterRequest filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("isActive")));

            String search = trimToNull(filter.getSearch());
            if (search != null) {
                String pattern = "%" + escapeLike(search.toLowerCase()) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern, '\\'),
                        cb.like(cb.lower(root.get("topic")), pattern, '\\')));
            }

            List<String> topics = normalizeLower(filter.getTopics());
            if (!topics.isEmpty()) {
                predicates.add(cb.lower(cb.trim(root.get("topic"))).in(topics));
            }

            List<Position> positions = filter.getTargetPositions() == null ? List.of()
                    : filter.getTargetPositions().stream().filter(Objects::nonNull).distinct().toList();
            if (!positions.isEmpty()) {
                predicates.add(root.get("targetPosition").in(positions));
            }

            String level = trimToNull(filter.getLevel());
            if (level != null && !"ALL".equalsIgnoreCase(level)) {
                predicates.add(cb.equal(cb.lower(root.get("level")), level.toLowerCase()));
            }

            QuizAttemptFilter attemptStatus = filter.getAttemptStatus();
            UUID candidateId = filter.getCandidateId();
            if (candidateId != null && attemptStatus != null && attemptStatus != QuizAttemptFilter.ALL) {
                Predicate completed = cb.exists(completedAttempts(root, query, cb, candidateId, false));
                Predicate passed = cb.exists(completedAttempts(root, query, cb, candidateId, true));
                switch (attemptStatus) {
                    case PASSED -> predicates.add(passed);
                    case FAILED -> predicates.add(cb.and(completed, cb.not(passed)));
                    case NOT_ATTEMPTED -> predicates.add(cb.not(completed));
                    default -> { }
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Subquery các lượt đã nộp (COMPLETED) của user cho quiz hiện tại; onlyPassed = điểm >= passingScore của quiz.
     */
    private static Subquery<Long> completedAttempts(Root<Quiz> root, CriteriaQuery<?> query, CriteriaBuilder cb,
                                                    UUID candidateId, boolean onlyPassed) {
        Subquery<Long> sub = query.subquery(Long.class);
        Root<QuizAttempt> attempt = sub.from(QuizAttempt.class);
        List<Predicate> conditions = new ArrayList<>();
        conditions.add(cb.equal(attempt.get("quizId"), root.get("id")));
        conditions.add(cb.equal(attempt.get("candidateId"), candidateId));
        conditions.add(cb.equal(attempt.get("status"), AttemptStatus.COMPLETED));
        if (onlyPassed) {
            conditions.add(cb.isNotNull(attempt.get("score")));
            conditions.add(cb.ge(attempt.get("score"), root.get("passingScore")));
        }
        return sub.select(attempt.get("id")).where(conditions.toArray(new Predicate[0]));
    }

    private static List<String> normalizeLower(List<String> values) {
        if (values == null) {
            return List.of();
        }
        return values.stream()
                .map(QuizSpecifications::trimToNull)
                .filter(Objects::nonNull)
                .filter(v -> !"ALL".equalsIgnoreCase(v))
                .map(String::toLowerCase)
                .distinct()
                .toList();
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
