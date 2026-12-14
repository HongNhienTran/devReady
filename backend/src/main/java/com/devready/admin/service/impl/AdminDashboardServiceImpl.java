package com.devready.admin.service.impl;

import com.devready.admin.cache.AdminRedisCacheHelper;
import com.devready.admin.dto.response.AdminDashboardStatsResponse;
import com.devready.admin.service.AdminDashboardService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.common.enums.Role;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewReportRepository interviewReportRepository;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final CvRepository cvRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final FlashcardSetRepository flashcardSetRepository;
    private final FlashcardRepository flashcardRepository;
    private final AdminRedisCacheHelper cacheHelper;

    private static final String DASHBOARD_STATS_CACHE_KEY = "admin:dashboard:stats";

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardStatsResponse getDashboardStats() {
        if (cacheHelper == null) {
            return computeDashboardStats();
        }
        return cacheHelper.getOrCompute(
                DASHBOARD_STATS_CACHE_KEY,
                Duration.ofMinutes(2),
                AdminDashboardStatsResponse.class,
                this::computeDashboardStats
        );
    }

    private AdminDashboardStatsResponse computeDashboardStats() {
        // 1. Overview KPIs
        long totalUsers = userRepository.count();
        long totalCandidates = userRepository.countByRole(Role.CANDIDATE);
        long totalInterviews = interviewSessionRepository.count();
        long totalCvEvaluations = cvAnalysisRepository.count();
        long totalUploadedCvs = cvRepository.count();

        // Thống kê theo trạng thái phiên phỏng vấn
        long completedInterviews = 0;
        long inProgressInterviews = 0;
        long cancelledInterviews = 0;

        List<Object[]> statusCounts = interviewSessionRepository.countSessionsByStatus();
        for (Object[] row : statusCounts) {
            String status = row[0] != null ? row[0].toString() : "";
            long count = ((Number) row[1]).longValue();
            if ("COMPLETED".equalsIgnoreCase(status)) {
                completedInterviews += count;
            } else if ("IN_PROGRESS".equalsIgnoreCase(status)) {
                inProgressInterviews += count;
            } else if ("CANCELLED".equalsIgnoreCase(status)) {
                cancelledInterviews += count;
            }
        }

        // Tỷ lệ hoàn thành phiên (Tránh chia cho 0)
        double completionRate = totalInterviews > 0
                ? round1(completedInterviews * 100.0 / totalInterviews)
                : 0.0;

        // 2. Điểm trung bình tổng quan & 5 khía cạnh kỹ năng cốt lõi (1 SQL query duy
        // nhất)
        List<Object[]> pillarStatsList = interviewReportRepository.getPillarAveragesAndCount();
        double avgOverall = 0.0;
        double avgTechnical = 0.0;
        double avgProblem = 0.0;
        double avgComm = 0.0;
        double avgFocus = 0.0;
        double avgAttire = 0.0;
        long totalAssessedSessions = 0;

        if (pillarStatsList != null && !pillarStatsList.isEmpty()) {
            Object[] row = pillarStatsList.get(0);
            avgOverall = row[0] != null ? round1(((Number) row[0]).doubleValue()) : 0.0;
            avgTechnical = row[1] != null ? round1(((Number) row[1]).doubleValue()) : 0.0;
            avgProblem = row[2] != null ? round1(((Number) row[2]).doubleValue()) : 0.0;
            avgComm = row[3] != null ? round1(((Number) row[3]).doubleValue()) : 0.0;
            avgFocus = row[4] != null ? round1(((Number) row[4]).doubleValue()) : 0.0;
            avgAttire = row[5] != null ? round1(((Number) row[5]).doubleValue()) : 0.0;
            totalAssessedSessions = row[6] != null ? ((Number) row[6]).longValue() : 0;
        }

        // 3. Phổ điểm đánh giá phiên phỏng vấn (4 dải điểm loại trừ lẫn nhau)
        List<Object[]> tierCountsList = interviewReportRepository.getScoreDistributionCounts();
        long excellentCount = 0;
        long goodCount = 0;
        long passingCount = 0;
        long poorCount = 0;

        if (tierCountsList != null && !tierCountsList.isEmpty()) {
            Object[] row = tierCountsList.get(0);
            excellentCount = row[0] != null ? ((Number) row[0]).longValue() : 0;
            goodCount = row[1] != null ? ((Number) row[1]).longValue() : 0;
            passingCount = row[2] != null ? ((Number) row[2]).longValue() : 0;
            poorCount = row[3] != null ? ((Number) row[3]).longValue() : 0;
        }

        List<AdminDashboardStatsResponse.ScoreTierItem> scoreDistribution = List.of(
                AdminDashboardStatsResponse.ScoreTierItem.builder()
                        .tierKey("EXCELLENT")
                        .label("Xuất sắc (85 - 100)")
                        .range("85 - 100")
                        .count(excellentCount)
                        .percentage(totalAssessedSessions > 0 ? round1(excellentCount * 100.0 / totalAssessedSessions)
                                : 0.0)
                        .color("bg-blue-600")
                        .build(),
                AdminDashboardStatsResponse.ScoreTierItem.builder()
                        .tierKey("GOOD")
                        .label("Khá tốt (70 - 84)")
                        .range("70 - 84")
                        .count(goodCount)
                        .percentage(totalAssessedSessions > 0 ? round1(goodCount * 100.0 / totalAssessedSessions) : 0.0)
                        .color("bg-blue-400")
                        .build(),
                AdminDashboardStatsResponse.ScoreTierItem.builder()
                        .tierKey("AVERAGE")
                        .label("Đạt chuẩn (50 - 69)")
                        .range("50 - 69")
                        .count(passingCount)
                        .percentage(
                                totalAssessedSessions > 0 ? round1(passingCount * 100.0 / totalAssessedSessions) : 0.0)
                        .color("bg-slate-400")
                        .build(),
                AdminDashboardStatsResponse.ScoreTierItem.builder()
                        .tierKey("POOR")
                        .label("Cần cải thiện (< 50)")
                        .range("< 50")
                        .count(poorCount)
                        .percentage(totalAssessedSessions > 0 ? round1(poorCount * 100.0 / totalAssessedSessions) : 0.0)
                        .color("bg-rose-500")
                        .build());

        // 4. 5 Trụ cột Kỹ năng Cốt lõi
        List<AdminDashboardStatsResponse.CompetencyScoreItem> competencyScores = List.of(
                AdminDashboardStatsResponse.CompetencyScoreItem.builder()
                        .key("TECHNICAL")
                        .name("Kiến thức Chuyên môn Kỹ thuật")
                        .score(avgTechnical)
                        .assessedCount(totalAssessedSessions)
                        .build(),
                AdminDashboardStatsResponse.CompetencyScoreItem.builder()
                        .key("PROBLEM_SOLVING")
                        .name("Tư duy & Giải quyết Vấn đề")
                        .score(avgProblem)
                        .assessedCount(totalAssessedSessions)
                        .build(),
                AdminDashboardStatsResponse.CompetencyScoreItem.builder()
                        .key("COMMUNICATION")
                        .name("Kỹ năng Giao tiếp & Phản xạ")
                        .score(avgComm)
                        .assessedCount(totalAssessedSessions)
                        .build(),
                AdminDashboardStatsResponse.CompetencyScoreItem.builder()
                        .key("FOCUS")
                        .name("Mức độ Tập trung & Tương tác")
                        .score(avgFocus)
                        .assessedCount(totalAssessedSessions)
                        .build(),
                AdminDashboardStatsResponse.CompetencyScoreItem.builder()
                        .key("ATTIRE")
                        .name("Tác phong & Trang phục Phù hợp")
                        .score(avgAttire)
                        .assessedCount(totalAssessedSessions)
                        .build());

        String lowestCompetencyName = null;
        double lowestCompetencyScore = 0.0;

        if (totalAssessedSessions > 0) {
            AdminDashboardStatsResponse.CompetencyScoreItem lowest = competencyScores.stream()
                    .min(Comparator.comparingDouble(AdminDashboardStatsResponse.CompetencyScoreItem::getScore))
                    .orElse(null);
            if (lowest != null) {
                lowestCompetencyName = lowest.getName();
                lowestCompetencyScore = lowest.getScore();
            }
        }

        // 5. Phân bổ vị trí phỏng vấn thực tế từ interview_sessions
        List<Object[]> positionRows = interviewSessionRepository.countSessionsByPosition();
        List<AdminDashboardStatsResponse.PositionDistributionItem> positionDistribution = new ArrayList<>();
        Map<String, Long> roleDistributionMap = new LinkedHashMap<>();

        for (Object[] row : positionRows) {
            String pos = row[0] != null ? row[0].toString() : "Chưa xác định";
            long count = ((Number) row[1]).longValue();
            double pct = totalInterviews > 0 ? round1(count * 100.0 / totalInterviews) : 0.0;

            positionDistribution.add(AdminDashboardStatsResponse.PositionDistributionItem.builder()
                    .position(pos)
                    .count(count)
                    .percentage(pct)
                    .build());
            roleDistributionMap.put(pos, count);
        }

        // 6. Xu hướng Hoạt động (Dữ liệu thời gian thực cho 7D, 30D, 90D)
        Instant since90Days = Instant.now().minus(91, ChronoUnit.DAYS);
        Map<LocalDate, Long> interviewDailyMap = new HashMap<>();
        List<Object[]> dailySessions = interviewSessionRepository.countCompletedSessionsDailySince(since90Days);
        for (Object[] row : dailySessions) {
            if (row[0] != null) {
                LocalDate date = parseLocalDate(row[0]);
                long cnt = ((Number) row[1]).longValue();
                if (date != null)
                    interviewDailyMap.put(date, cnt);
            }
        }

        Map<LocalDate, Long> cvDailyMap = new HashMap<>();
        List<Object[]> dailyCvs = cvAnalysisRepository.countCvAnalysesDailySince(since90Days);
        for (Object[] row : dailyCvs) {
            if (row[0] != null) {
                LocalDate date = parseLocalDate(row[0]);
                long cnt = ((Number) row[1]).longValue();
                if (date != null)
                    cvDailyMap.put(date, cnt);
            }
        }

        List<AdminDashboardStatsResponse.TrendDataPoint> trend7d = buildTrendData(7, interviewDailyMap, cvDailyMap);
        List<AdminDashboardStatsResponse.TrendDataPoint> trend30d = buildTrendData(30, interviewDailyMap, cvDailyMap);
        List<AdminDashboardStatsResponse.TrendDataPoint> trend90d = buildTrendData(90, interviewDailyMap, cvDailyMap);

        // 7. Thống kê tài nguyên học tập thực tế
        long totalQuizQuestions = quizQuestionRepository.count();
        long totalFlashcardSets = flashcardSetRepository.count();
        long totalFlashcards = flashcardRepository.count();

        // 8. Hoạt động gần đây (Tối ưu hóa tránh N+1 query)
        List<AdminDashboardStatsResponse.RecentActivityItem> activities = buildRecentActivities();

        // 9. Giam sat & Quan ly phien bi treo (Zombie Sessions)
        List<InterviewSession> initializedZombies = interviewSessionRepository.findInitializedZombies();
        if (initializedZombies == null)
            initializedZombies = Collections.emptyList();
        List<InterviewSession> overdueInProgress = interviewSessionRepository.findOverdueInProgressSessions();
        if (overdueInProgress == null)
            overdueInProgress = Collections.emptyList();

        long initCount = initializedZombies.size();
        long overdueCount = overdueInProgress.size();
        long totalZombies = initCount + overdueCount;

        List<AdminDashboardStatsResponse.ZombieSessionItem> zombieList = new ArrayList<>();
        Instant now = Instant.now();

        Set<UUID> zombieCandIds = new HashSet<>();
        for (InterviewSession s : initializedZombies) {
            if (s.getCandidateId() != null)
                zombieCandIds.add(s.getCandidateId());
        }
        for (InterviewSession s : overdueInProgress) {
            if (s.getCandidateId() != null)
                zombieCandIds.add(s.getCandidateId());
        }
        Map<UUID, User> zombieUserMap = zombieCandIds.isEmpty() ? Collections.emptyMap()
                : userRepository.findAllById(zombieCandIds).stream()
                        .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        for (InterviewSession s : initializedZombies) {
            User u = zombieUserMap.get(s.getCandidateId());
            long stuckMinutes = s.getCreatedAt() != null ? Duration.between(s.getCreatedAt(), now).toMinutes() : 0;
            String typeName = s.getMode() != null ? s.getMode().name() : "VIDEO_CALL";
            zombieList.add(AdminDashboardStatsResponse.ZombieSessionItem.builder()
                    .id(s.getId())
                    .candidateName(u != null ? u.getFullName() : "Ứng viên")
                    .candidateEmail(u != null ? u.getEmail() : "N/A")
                    .position(s.getPosition())
                    .level(s.getLevel())
                    .status("INITIALIZED")
                    .interviewType(typeName)
                    .stuckReason("Treo ở sảnh chờ > 15 phút (chưa bắt đầu)")
                    .createdAt(s.getCreatedAt())
                    .startedAt(s.getStartedAt())
                    .durationMinutes(s.getDurationMinutes())
                    .stuckDurationMinutes(stuckMinutes)
                    .build());
        }

        for (InterviewSession s : overdueInProgress) {
            User u = zombieUserMap.get(s.getCandidateId());
            Instant refTime = s.getStartedAt() != null ? s.getStartedAt() : s.getCreatedAt();
            long stuckMinutes = refTime != null ? Duration.between(refTime, now).toMinutes() : 0;
            int dur = s.getDurationMinutes() != null ? s.getDurationMinutes() : 30;
            String typeName = s.getMode() != null ? s.getMode().name() : "VIDEO_CALL";
            zombieList.add(AdminDashboardStatsResponse.ZombieSessionItem.builder()
                    .id(s.getId())
                    .candidateName(u != null ? u.getFullName() : "Ứng viên")
                    .candidateEmail(u != null ? u.getEmail() : "N/A")
                    .position(s.getPosition())
                    .level(s.getLevel())
                    .status("IN_PROGRESS")
                    .interviewType(typeName)
                    .stuckReason("Vượt quá thời lượng tối đa cho phép")
                    .createdAt(s.getCreatedAt())
                    .startedAt(s.getStartedAt())
                    .durationMinutes(dur)
                    .stuckDurationMinutes(stuckMinutes)
                    .build());
        }

        List<AdminDashboardStatsResponse.ActionTodoItem> actionTodos = buildActionAlertsAndTodos();

        return AdminDashboardStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalCandidates(totalCandidates)
                .activeCandidatesToday(Math.max(1, totalCandidates))
                .totalInterviews(totalInterviews)
                .completedInterviews(completedInterviews)
                .inProgressInterviews(inProgressInterviews)
                .cancelledInterviews(cancelledInterviews)
                .interviewCompletionRate(completionRate)
                .totalCvEvaluations(totalCvEvaluations)
                .totalUploadedCvs(totalUploadedCvs)
                .averageScore(avgOverall)
                .totalAssessedSessions(totalAssessedSessions)
                .totalQuizQuestions(totalQuizQuestions)
                .totalFlashcardSets(totalFlashcardSets)
                .totalFlashcards(totalFlashcards)
                .positionDistribution(positionDistribution)
                .roleDistribution(roleDistributionMap)
                .scoreDistribution(scoreDistribution)
                .competencyScores(competencyScores)
                .lowestCompetencyName(lowestCompetencyName)
                .lowestCompetencyScore(lowestCompetencyScore)
                .trend7d(trend7d)
                .trend30d(trend30d)
                .trend90d(trend90d)
                .recentActivities(activities)
                .initializedZombiesCount(initCount)
                .overdueInProgressCount(overdueCount)
                .totalZombieSessions(totalZombies)
                .zombieSessions(zombieList)
                .actionTodos(actionTodos)
                .build();
    }

    private List<AdminDashboardStatsResponse.TrendDataPoint> buildTrendData(
            int days,
            Map<LocalDate, Long> interviewDailyMap,
            Map<LocalDate, Long> cvDailyMap) {
        List<AdminDashboardStatsResponse.TrendDataPoint> list = new ArrayList<>(days);
        LocalDate today = LocalDate.now();
        DateTimeFormatter labelFormatter = DateTimeFormatter.ofPattern("dd/MM");
        DateTimeFormatter dateISO = DateTimeFormatter.ISO_LOCAL_DATE;

        for (int i = days - 1; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            long interviews = interviewDailyMap.getOrDefault(date, 0L);
            long cvs = cvDailyMap.getOrDefault(date, 0L);
            list.add(AdminDashboardStatsResponse.TrendDataPoint.builder()
                    .label(date.format(labelFormatter))
                    .date(date.format(dateISO))
                    .interviews(interviews)
                    .cvs(cvs)
                    .build());
        }
        return list;
    }

    private List<AdminDashboardStatsResponse.RecentActivityItem> buildRecentActivities() {
        List<AdminDashboardStatsResponse.RecentActivityItem> activities = new ArrayList<>();

        List<InterviewSession> recentSessions = interviewSessionRepository.findTop5ByOrderByCreatedAtDesc();
        List<CvAnalysis> recentAnalyses = cvAnalysisRepository.findTop5ByOrderByAnalyzedAtDesc();
        List<User> recentUsers = userRepository.findTop5ByOrderByCreatedAtDesc();

        // Batch pre-fetch all needed users
        Set<UUID> userIds = new HashSet<>();
        for (InterviewSession s : recentSessions) {
            if (s.getCandidateId() != null)
                userIds.add(s.getCandidateId());
        }
        for (CvAnalysis a : recentAnalyses) {
            if (a.getCv() != null && a.getCv().getCandidateId() != null) {
                userIds.add(a.getCv().getCandidateId());
            }
        }
        for (User u : recentUsers) {
            userIds.add(u.getId());
        }

        Map<UUID, User> userMap = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        // 1. Phỏng vấn
        for (InterviewSession session : recentSessions) {
            User u = userMap.get(session.getCandidateId());
            String email = u != null ? u.getEmail() : "Ứng viên";
            String candidateName = u != null ? u.getFullName() : "Ứng viên";

            String statusLabel = switch (session.getStatus()) {
                case COMPLETED -> "hoàn thành";
                case IN_PROGRESS -> "đang diễn ra";
                case INITIALIZED -> "chờ bắt đầu";
                case CANCELLED -> "đã hủy";
            };

            activities.add(AdminDashboardStatsResponse.RecentActivityItem.builder()
                    .id("int-" + session.getId())
                    .type("INTERVIEW")
                    .title("Phiên phỏng vấn " + statusLabel)
                    .description("Ứng viên " + candidateName + " • Vị trí " + session.getPosition() + " ("
                            + session.getLevel() + ")")
                    .timestamp(formatTimeAgo(session.getCreatedAt()))
                    .userEmail(email)
                    .build());
        }

        // 2. Phân tích CV
        for (CvAnalysis analysis : recentAnalyses) {
            UUID candId = analysis.getCv() != null ? analysis.getCv().getCandidateId() : null;
            User u = candId != null ? userMap.get(candId) : null;
            String email = u != null ? u.getEmail() : "Ứng viên";

            float matchScore = analysis.getScore() != null ? analysis.getScore() : 0f;
            String targetPos = analysis.getTargetPosition() != null ? analysis.getTargetPosition() : "Chuyên môn";
            activities.add(AdminDashboardStatsResponse.RecentActivityItem.builder()
                    .id("cv-" + analysis.getId())
                    .type("CV_EVALUATION")
                    .title("Phân tích ATS CV mới")
                    .description("Điểm khớp ATS: " + Math.round(matchScore) + "% (" + targetPos + ")")
                    .timestamp(formatTimeAgo(analysis.getAnalyzedAt()))
                    .userEmail(email)
                    .build());
        }

        // 3. Người dùng mới
        for (User u : recentUsers) {
            activities.add(AdminDashboardStatsResponse.RecentActivityItem.builder()
                    .id("usr-" + u.getId())
                    .type("USER_REGISTRATION")
                    .title("Tài khoản mới tạo")
                    .description(u.getFullName() + " ("
                            + ("ADMIN".equalsIgnoreCase(u.getRole().name()) ? "Quản trị viên" : "Ứng viên")
                            + ") đã đăng ký tài khoản")
                    .timestamp(formatTimeAgo(u.getCreatedAt()))
                    .userEmail(u.getEmail())
                    .build());
        }

        return activities.stream().limit(8).collect(Collectors.toList());
    }

    private List<AdminDashboardStatsResponse.ActionTodoItem> buildActionAlertsAndTodos() {
        List<AdminDashboardStatsResponse.ActionTodoItem> todos = new ArrayList<>();

        try {
            // Quét các vị trí có điểm ATS trung bình dưới 30% (ngưỡng 30.0f)
            List<Object[]> lowScorePositions = cvAnalysisRepository.findPositionsWithLowAverageScore(30.0);
            if (lowScorePositions != null && !lowScorePositions.isEmpty()) {
                List<String> positionsNeedingKeywordReview = new ArrayList<>();
                String firstPosition = null;

                for (Object[] row : lowScorePositions) {
                    String pos = row[0] != null ? row[0].toString() : "UNKNOWN";
                    double avgScore = row[1] != null ? ((Number) row[1]).doubleValue() : 0.0;
                    long count = row[2] != null ? ((Number) row[2]).longValue() : 0;

                    if (firstPosition == null && !"UNKNOWN".equalsIgnoreCase(pos)) {
                        firstPosition = pos;
                    }
                    positionsNeedingKeywordReview.add(pos + " (TB: " + Math.round(avgScore) + "% từ " + count + " hồ sơ)");
                }

                if (!positionsNeedingKeywordReview.isEmpty()) {
                    String targetUrl = "/admin/rag-knowledge-hub?tab=sample-jds";
                    if (lowScorePositions.size() == 1 && firstPosition != null) {
                        targetUrl += "&position=" + firstPosition;
                    }

                    String title = positionsNeedingKeywordReview.size() == 1
                            ? "1 vị trí có điểm khớp ATS trung bình quá thấp (< 30%) - " + positionsNeedingKeywordReview.get(0)
                            : positionsNeedingKeywordReview.size() + " vị trí có điểm khớp ATS trung bình quá thấp (< 30%)";

                    todos.add(AdminDashboardStatsResponse.ActionTodoItem.builder()
                            .id("low-ats-score-positions")
                            .severity("WARNING")
                            .category("AI_PIPELINE")
                            .title(title)
                            .description("Bộ từ khóa core_skills trong sample_jds có thể đang quá khắt khe hoặc xa thực tế đối với: "
                                    + String.join(", ", positionsNeedingKeywordReview))
                            .count(positionsNeedingKeywordReview.size())
                            .actionLabel("Cập nhật JD mẫu")
                            .actionUrl(targetUrl)
                            .build());
                }
            }
        } catch (Exception e) {
            log.error("Lỗi khi quét các vị trí có điểm ATS trung bình thấp: {}", e.getMessage(), e);
        }

        return todos;
    }

    private LocalDate parseLocalDate(Object obj) {
        if (obj instanceof java.sql.Date sqlDate) {
            return sqlDate.toLocalDate();
        }
        if (obj instanceof LocalDate localDate) {
            return localDate;
        }
        if (obj instanceof java.util.Date utilDate) {
            return utilDate.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
        }
        return null;
    }

    private double round1(double value) {
        return BigDecimal.valueOf(value).setScale(1, RoundingMode.HALF_UP).doubleValue();
    }

    private String formatTimeAgo(Instant instant) {
        if (instant == null)
            return "Vừa xong";
        Duration diff = Duration.between(instant, Instant.now());
        if (diff.isNegative() || diff.toMinutes() < 1)
            return "Vừa xong";
        if (diff.toMinutes() < 60)
            return diff.toMinutes() + " phút trước";
        if (diff.toHours() < 24)
            return diff.toHours() + " giờ trước";
        return diff.toDays() + " ngày trước";
    }

    @Override
    @Transactional
    public int cleanupZombieSessions() {
        List<InterviewSession> initializedZombies = interviewSessionRepository.findInitializedZombies();
        if (initializedZombies == null)
            initializedZombies = Collections.emptyList();
        List<InterviewSession> overdueInProgress = interviewSessionRepository.findOverdueInProgressSessions();
        if (overdueInProgress == null)
            overdueInProgress = Collections.emptyList();

        List<InterviewSession> toCancel = new ArrayList<>();
        toCancel.addAll(initializedZombies);
        toCancel.addAll(overdueInProgress);

        if (toCancel.isEmpty()) {
            return 0;
        }

        for (InterviewSession session : toCancel) {
            session.setStatus(InterviewStatus.CANCELLED);
        }

        interviewSessionRepository.saveAll(toCancel);
        if (cacheHelper != null) {
            cacheHelper.evict(DASHBOARD_STATS_CACHE_KEY);
        }
        log.info(">>> [AdminDashboard] Đã dọn dẹp và hủy {} phiên phỏng vấn bị kẹt/treo (zombie).", toCancel.size());
        return toCancel.size();
    }

}
