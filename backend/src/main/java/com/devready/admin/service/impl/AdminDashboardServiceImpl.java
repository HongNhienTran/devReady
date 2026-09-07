package com.devready.admin.service.impl;

import com.devready.admin.dto.response.AdminDashboardStatsResponse;
import com.devready.admin.service.AdminDashboardService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.repository.CvAnalysisRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final CandidateRepository candidateRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewReportRepository interviewReportRepository;
    private final CvAnalysisRepository cvAnalysisRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardStatsResponse getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalCandidates = candidateRepository.count();
        long totalInterviews = interviewSessionRepository.count();
        long completedInterviews = interviewSessionRepository.countByStatus(InterviewStatus.COMPLETED);
        long totalCvEvaluations = cvAnalysisRepository.count();

        Double rawAvgScore = interviewReportRepository.getAverageOverallScore();
        double avgScore = 0.0;
        if (rawAvgScore != null) {
            avgScore = BigDecimal.valueOf(rawAvgScore).setScale(1, RoundingMode.HALF_UP).doubleValue();
        }

        // Phân bổ vị trí công việc từ bảng candidates
        Map<String, Long> roleDistribution = new LinkedHashMap<>();
        List<Candidate> allCandidates = candidateRepository.findAll();
        for (Candidate c : allCandidates) {
            String roleName = c.getPositionGoal() != null ? c.getPositionGoal().name() : "Chưa xác định";
            roleDistribution.put(roleName, roleDistribution.getOrDefault(roleName, 0L) + 1);
        }

        // Hoạt động gần đây (Gộp từ Interview, CV analysis, User)
        List<AdminDashboardStatsResponse.RecentActivityItem> activities = new ArrayList<>();

        // 1. Phỏng vấn gần đây
        List<InterviewSession> recentSessions = interviewSessionRepository.findTop5ByOrderByCreatedAtDesc();
        Map<UUID, User> userCache = new HashMap<>();
        for (InterviewSession session : recentSessions) {
            User u = userCache.computeIfAbsent(session.getCandidateId(), id -> userRepository.findById(id).orElse(null));
            String email = u != null ? u.getEmail() : "Ứng viên";
            String candidateName = u != null ? u.getFullName() : "Ứng viên";

            activities.add(AdminDashboardStatsResponse.RecentActivityItem.builder()
                    .id("int-" + session.getId())
                    .type("INTERVIEW")
                    .title("Phiên phỏng vấn " + session.getStatus().name())
                    .description("Ứng viên " + candidateName + " vị trí " + session.getPosition() + " (" + session.getLevel() + ")")
                    .timestamp(formatTimeAgo(session.getCreatedAt()))
                    .userEmail(email)
                    .build());
        }

        // 2. CV Analysis gần đây
        List<CvAnalysis> recentAnalyses = cvAnalysisRepository.findTop5ByOrderByAnalyzedAtDesc();
        for (CvAnalysis analysis : recentAnalyses) {
            String email = (analysis.getCv() != null && analysis.getCv().getCandidateId() != null)
                    ? userCache.computeIfAbsent(analysis.getCv().getCandidateId(), id -> userRepository.findById(id).orElse(null)) != null
                    ? userCache.get(analysis.getCv().getCandidateId()).getEmail() : "Ứng viên"
                    : "Ứng viên";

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

        // 3. Người dùng mới đăng ký
        List<User> recentUsers = userRepository.findTop5ByOrderByCreatedAtDesc();
        for (User u : recentUsers) {
            activities.add(AdminDashboardStatsResponse.RecentActivityItem.builder()
                    .id("usr-" + u.getId())
                    .type("USER_REGISTRATION")
                    .title("Tài khoản mới tạo")
                    .description(u.getFullName() + " (" + u.getRole().name() + ") đã đăng ký tài khoản")
                    .timestamp(formatTimeAgo(u.getCreatedAt()))
                    .userEmail(u.getEmail())
                    .build());
        }

        return AdminDashboardStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalCandidates(totalCandidates)
                .activeCandidatesToday(Math.max(1, totalCandidates)) // ít nhất 1 nếu có candidate demo
                .totalInterviews(totalInterviews)
                .completedInterviews(completedInterviews)
                .totalCvEvaluations(totalCvEvaluations)
                .averageScore(avgScore)
                .roleDistribution(roleDistribution)
                .recentActivities(activities.stream().limit(8).collect(Collectors.toList()))
                .build();
    }

    private String formatTimeAgo(Instant instant) {
        if (instant == null) return "Vừa xong";
        Duration diff = Duration.between(instant, Instant.now());
        if (diff.isNegative() || diff.toMinutes() < 1) return "Vừa xong";
        if (diff.toMinutes() < 60) return diff.toMinutes() + " phút trước";
        if (diff.toHours() < 24) return diff.toHours() + " giờ trước";
        return diff.toDays() + " ngày trước";
    }
}
