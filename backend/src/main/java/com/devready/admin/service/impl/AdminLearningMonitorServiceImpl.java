package com.devready.admin.service.impl;

import com.devready.admin.dto.response.AdminLearnerDetailResponse;
import com.devready.admin.dto.response.AdminLearnerProgressResponse;
import com.devready.admin.dto.response.AdminLearningMonitorStatsResponse;
import com.devready.admin.service.AdminLearningMonitorService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.Role;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.learning.entity.FlashcardAttempt;
import com.devready.learning.entity.FlashcardAttemptItem;
import com.devready.learning.entity.FlashcardSet;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizAttempt;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.devready.learning.repository.FlashcardAttemptItemRepository;
import com.devready.learning.repository.FlashcardAttemptRepository;
import com.devready.learning.repository.FlashcardRepository;
import com.devready.learning.repository.FlashcardSetRepository;
import com.devready.learning.streak.entity.LearningProgress;
import com.devready.learning.streak.repository.LearningProgressRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminLearningMonitorServiceImpl implements AdminLearningMonitorService {

    private final UserRepository userRepository;
    private final CandidateRepository candidateRepository;
    private final LearningProgressRepository learningProgressRepository;
    private final FlashcardAttemptRepository flashcardAttemptRepository;
    private final FlashcardAttemptItemRepository flashcardAttemptItemRepository;
    private final FlashcardSetRepository flashcardSetRepository;
    private final FlashcardRepository flashcardRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizRepository quizRepository;

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    @Override
    @Transactional(readOnly = true)
    public AdminLearningMonitorStatsResponse getMonitorStats() {
        long activeStreakCandidates = learningProgressRepository.countByStreakGreaterThan(0);
        long totalFlashcardsReviewed = flashcardAttemptItemRepository.count();
        long quizzesCompleted = quizAttemptRepository.countBySubmittedAtIsNotNull();
        Double avgScoreObj = quizAttemptRepository.getAverageScore();
        double averageQuizScore = avgScoreObj != null ? Math.round(avgScoreObj * 10.0) / 10.0 : 0.0;

        double retentionRate = 0.0;
        if (totalFlashcardsReviewed > 0) {
            long masteredCards = flashcardAttemptItemRepository.countByIsDifficultFalse();
            retentionRate = Math.round((masteredCards * 1000.0) / totalFlashcardsReviewed) / 10.0;
        }

        return AdminLearningMonitorStatsResponse.builder()
                .activeStreakCandidates(activeStreakCandidates)
                .totalFlashcardsReviewed(totalFlashcardsReviewed)
                .quizzesCompleted(quizzesCompleted)
                .averageQuizScore(averageQuizScore)
                .retentionRate(retentionRate)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminLearnerProgressResponse> getLearners(String search, String streakFilter, String positionFilter, Pageable pageable) {
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("role"), Role.CANDIDATE));

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<User> userPage = userRepository.findAll(spec, pageable);

        List<AdminLearnerProgressResponse> list = userPage.getContent().stream()
                .map(this::mapToLearnerProgress)
                .filter(res -> {
                    // Filter by streak
                    if ("STREAK_7".equalsIgnoreCase(streakFilter) && res.getStreak() < 7) return false;
                    if ("STREAK_3".equalsIgnoreCase(streakFilter) && res.getStreak() < 3) return false;
                    if ("STREAK_ACTIVE".equalsIgnoreCase(streakFilter) && res.getStreak() < 1) return false;
                    if ("STREAK_BROKEN".equalsIgnoreCase(streakFilter) && res.getStreak() > 0) return false;

                    // Filter by position
                    if (positionFilter != null && !positionFilter.isBlank() && !"ALL".equalsIgnoreCase(positionFilter)) {
                        if (!res.getTargetPosition().toUpperCase().contains(positionFilter.toUpperCase())) {
                            return false;
                        }
                    }

                    return true;
                })
                .collect(Collectors.toList());

        return new PageImpl<>(list, pageable, userPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminLearnerDetailResponse getLearnerDetail(UUID candidateId) {
        User user = userRepository.findById(candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + candidateId));

        Candidate candidate = candidateRepository.findById(candidateId).orElse(null);
        LearningProgress progress = learningProgressRepository.findById(candidateId).orElse(null);

        int currentStreak = 0;
        if (progress != null && progress.getStreak() != null) {
            currentStreak = progress.getStreak();
            if (isBeforeYesterday(progress.getUpdatedAt())) {
                currentStreak = 0;
            }
        }

        // Build 28-day activity heatmap
        LocalDate today = LocalDate.now();
        List<FlashcardAttempt> fcAttempts = flashcardAttemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId);
        List<QuizAttempt> qAttempts = quizAttemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId);

        Set<LocalDate> activeDates = new HashSet<>();
        for (FlashcardAttempt a : fcAttempts) {
            if (a.getStartedAt() != null) {
                activeDates.add(a.getStartedAt().atZone(ZoneId.systemDefault()).toLocalDate());
            }
        }
        for (QuizAttempt q : qAttempts) {
            if (q.getStartedAt() != null) {
                activeDates.add(q.getStartedAt().atZone(ZoneId.systemDefault()).toLocalDate());
            }
        }

        List<Integer> activityHeatmap = new ArrayList<>();
        int activeDaysCount = 0;
        for (int i = 27; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            if (activeDates.contains(d)) {
                activityHeatmap.add(1);
                activeDaysCount++;
            } else {
                activityHeatmap.add(0);
            }
        }

        // Studied Flashcard Sets
        Map<Long, List<FlashcardAttempt>> attemptsBySet = fcAttempts.stream()
                .filter(a -> a.getFlashcardSetId() != null)
                .collect(Collectors.groupingBy(FlashcardAttempt::getFlashcardSetId));

        List<AdminLearnerDetailResponse.StudiedSetItem> studiedSets = new ArrayList<>();
        for (Map.Entry<Long, List<FlashcardAttempt>> entry : attemptsBySet.entrySet()) {
            Long setId = entry.getKey();
            FlashcardSet set = flashcardSetRepository.findById(setId).orElse(null);
            if (set != null) {
                long totalInSet = flashcardRepository.countBySetId(setId);
                long masteredCount = flashcardAttemptRepository.countMasteredCardsByCandidateAndSet(candidateId, setId);
                long learnedCount = flashcardAttemptRepository.countDifficultCardsByCandidateAndSet(candidateId, setId) + masteredCount;
                if (learnedCount > totalInSet) learnedCount = totalInSet;
                
                String masteryStr = totalInSet > 0 ? ((masteredCount * 100) / totalInSet) + "%" : "0%";
                studiedSets.add(AdminLearnerDetailResponse.StudiedSetItem.builder()
                        .title(set.getTitle())
                        .topic(set.getTopic() != null ? set.getTopic() : "Chung")
                        .cardsLearned((int) learnedCount)
                        .totalCards((int) totalInSet)
                        .mastery(masteryStr)
                        .build());
            }
        }

        // Also check if candidate studied challenges
        boolean hasChallenge = fcAttempts.stream().anyMatch(a -> a.getChallengeId() != null);
        if (hasChallenge || studiedSets.isEmpty()) {
            long totalLearned = flashcardAttemptItemRepository.countTotalCardsLearnedByCandidate(candidateId);
            long mastered = flashcardAttemptItemRepository.countMasteredCardsByCandidate(candidateId);
            if (totalLearned > 0 && studiedSets.isEmpty()) {
                String masteryStr = ((mastered * 100) / totalLearned) + "%";
                studiedSets.add(AdminLearnerDetailResponse.StudiedSetItem.builder()
                        .title("Thử thách ôn tập Flashcard hàng ngày")
                        .topic("Tổng hợp Kiến thức")
                        .cardsLearned((int) totalLearned)
                        .totalCards((int) Math.max(totalLearned, 20))
                        .mastery(masteryStr)
                        .build());
            }
        }

        // Recent Quizzes
        List<AdminLearnerDetailResponse.RecentQuizItem> recentQuizzes = new ArrayList<>();
        List<QuizAttempt> topQuizzes = qAttempts.stream().limit(5).toList();
        for (QuizAttempt qa : topQuizzes) {
            Quiz quiz = quizRepository.findById(qa.getQuizId()).orElse(null);
            String quizName = quiz != null ? quiz.getTitle() : "Bài thi trắc nghiệm chuyên môn";
            String level = quiz != null && quiz.getTopic() != null ? quiz.getTopic() : "CHUNG";
            double score = qa.getScore() != null ? Math.round(qa.getScore() * 10.0) / 10.0 : 0.0;
            String dateFormatted = qa.getStartedAt() != null ? formatRelativeTime(qa.getStartedAt()) : "Gần đây";

            recentQuizzes.add(AdminLearnerDetailResponse.RecentQuizItem.builder()
                    .name(quizName)
                    .score(score)
                    .date(dateFormatted)
                    .level(level)
                    .build());
        }

        String targetPosition = "Chưa cập nhật";
        if (candidate != null) {
            if (candidate.getPositionGoal() != null) {
                targetPosition = formatPosition(candidate.getPositionGoal().name());
            } else if (candidate.getCareerGoal() != null) {
                targetPosition = formatPosition(candidate.getCareerGoal().name());
            }
        }

        return AdminLearnerDetailResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName() != null ? user.getFullName() : "Học viên")
                .email(user.getEmail())
                .avatar(candidate != null ? candidate.getAvatar() : null)
                .targetPosition(targetPosition)
                .streak(currentStreak)
                .activeDaysInLast28Days(activeDaysCount)
                .activityHeatmap(activityHeatmap)
                .studiedSets(studiedSets)
                .recentQuizzes(recentQuizzes)
                .build();
    }

    private AdminLearnerProgressResponse mapToLearnerProgress(User user) {
        UUID candidateId = user.getId();
        Candidate candidate = candidateRepository.findById(candidateId).orElse(null);
        LearningProgress progress = learningProgressRepository.findById(candidateId).orElse(null);

        int streak = 0;
        if (progress != null && progress.getStreak() != null) {
            streak = progress.getStreak();
            if (isBeforeYesterday(progress.getUpdatedAt())) {
                streak = 0;
            }
        }

        long totalFlashcardsLearned = flashcardAttemptItemRepository.countTotalCardsLearnedByCandidate(candidateId);
        long masteredCards = flashcardAttemptItemRepository.countMasteredCardsByCandidate(candidateId);
        double masteryPct = totalFlashcardsLearned > 0
                ? Math.round((masteredCards * 1000.0) / totalFlashcardsLearned) / 10.0
                : 0.0;

        long quizzesTaken = quizAttemptRepository.countByCandidateId(candidateId);
        Double avgQuizScore = quizAttemptRepository.getAverageScoreByCandidateId(candidateId);
        double averageScore = avgQuizScore != null ? Math.round(avgQuizScore * 10.0) / 10.0 : 0.0;

        // Determine last active time
        Instant lastActiveInstant = resolveLastActive(candidateId, progress, user);
        String lastActiveFormatted = formatRelativeTime(lastActiveInstant);

        // Status Level
        String statusLevel = "NEEDS_REMINDER";
        if (streak >= 5 || totalFlashcardsLearned >= 30 || (quizzesTaken >= 5 && averageScore >= 80.0)) {
            statusLevel = "DILIGENT";
        } else if (streak >= 1 || isWithinDays(lastActiveInstant, 7)) {
            statusLevel = "ACTIVE";
        }

        String targetPosition = "Chưa cập nhật";
        if (candidate != null) {
            if (candidate.getPositionGoal() != null) {
                targetPosition = formatPosition(candidate.getPositionGoal().name());
            } else if (candidate.getCareerGoal() != null) {
                targetPosition = formatPosition(candidate.getCareerGoal().name());
            }
        }

        return AdminLearnerProgressResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName() != null ? user.getFullName() : "Học viên")
                .email(user.getEmail())
                .avatar(candidate != null ? candidate.getAvatar() : null)
                .targetPosition(targetPosition)
                .streak(streak)
                .totalFlashcardsLearned((int) totalFlashcardsLearned)
                .flashcardMasteryPct(masteryPct)
                .totalQuizzesTaken((int) quizzesTaken)
                .averageQuizScore(averageScore)
                .lastActiveAt(lastActiveFormatted)
                .statusLevel(statusLevel)
                .build();
    }

    private Instant resolveLastActive(UUID candidateId, LearningProgress progress, User user) {
        Instant latest = null;

        List<FlashcardAttempt> fcAttempts = flashcardAttemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId);
        if (!fcAttempts.isEmpty() && fcAttempts.get(0).getStartedAt() != null) {
            latest = fcAttempts.get(0).getStartedAt();
        }

        List<QuizAttempt> qAttempts = quizAttemptRepository.findByCandidateIdOrderByStartedAtDesc(candidateId);
        if (!qAttempts.isEmpty() && qAttempts.get(0).getStartedAt() != null) {
            Instant qInstant = qAttempts.get(0).getStartedAt();
            if (latest == null || qInstant.isAfter(latest)) {
                latest = qInstant;
            }
        }

        if (progress != null && progress.getUpdatedAt() != null) {
            Instant pInstant = progress.getUpdatedAt().atZone(ZoneId.systemDefault()).toInstant();
            if (latest == null || pInstant.isAfter(latest)) {
                latest = pInstant;
            }
        }

        if (latest == null && user.getUpdatedAt() != null) {
            latest = user.getUpdatedAt().atZone(ZoneId.systemDefault()).toInstant();
        }

        return latest != null ? latest : Instant.now();
    }

    private String formatRelativeTime(Instant instant) {
        if (instant == null) return "Chưa có dữ liệu";

        LocalDateTime ldt = LocalDateTime.ofInstant(instant, ZoneId.systemDefault());
        LocalDateTime now = LocalDateTime.now();
        Duration duration = Duration.between(ldt, now);

        long seconds = duration.getSeconds();
        if (seconds < 60) {
            return "Vừa xong";
        }
        long minutes = seconds / 60;
        if (minutes < 60) {
            return minutes + " phút trước";
        }
        long hours = minutes / 60;
        if (hours < 24 && ldt.toLocalDate().isEqual(now.toLocalDate())) {
            return hours + " giờ trước";
        }
        if (ldt.toLocalDate().isEqual(now.toLocalDate().minusDays(1))) {
            return "Hôm qua, " + ldt.format(TIME_FORMATTER);
        }
        long days = duration.toDays();
        if (days < 7) {
            return days + " ngày trước";
        }
        return ldt.format(DATE_TIME_FORMATTER);
    }

    private boolean isWithinDays(Instant instant, int days) {
        if (instant == null) return false;
        return instant.isAfter(Instant.now().minus(Duration.ofDays(days)));
    }

    private boolean isBeforeYesterday(LocalDateTime dateTime) {
        if (dateTime == null) return true;
        LocalDate date = dateTime.toLocalDate();
        LocalDate yesterday = LocalDate.now().minusDays(1);
        return date.isBefore(yesterday);
    }

    private String formatPosition(String raw) {
        if (raw == null) return "Chưa cập nhật";
        return switch (raw.toUpperCase()) {
            case "BACKEND_DEVELOPER" -> "Backend Developer (Java/Spring Boot)";
            case "FRONTEND_DEVELOPER" -> "Frontend Developer (React/TypeScript)";
            case "FULLSTACK_DEVELOPER" -> "Fullstack Developer";
            case "DEVOPS_ENGINEER" -> "DevOps & Cloud Engineer";
            case "MOBILE_DEVELOPER" -> "Mobile Developer (Flutter/React Native)";
            case "AI_ENGINEER" -> "AI & Machine Learning Engineer";
            case "DATA_ENGINEER" -> "Data Engineer";
            case "SOFTWARE_ENGINEERING" -> "Kỹ sư phần mềm";
            default -> raw.replace('_', ' ');
        };
    }
}
