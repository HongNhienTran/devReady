package com.devready.admin.service.impl;

import com.devready.admin.dto.request.UpdateCandidateStatusRequest;
import com.devready.admin.dto.request.SendReengageEmailRequest;
import com.devready.notification.service.EmailService;
import com.devready.admin.dto.response.AdminCandidateDetailResponse;
import com.devready.admin.dto.response.AdminCandidateResponse;
import com.devready.admin.service.AdminCandidateService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.auth.repository.AuthAccountRepository;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.entity.CandidateProfile;
import com.devready.candidate.repository.CandidateProfileRepository;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.AccountStatus;
import com.devready.common.enums.Role;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewReport;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.learning.flashcard.repository.FlashcardAttemptItemRepository;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.resume.entity.Cv;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvRepository;
import com.devready.common.security.TokenBlacklistService;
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
public class AdminCandidateServiceImpl implements AdminCandidateService {

    private final UserRepository userRepository;
    private final AuthAccountRepository authAccountRepository;
    private final CandidateRepository candidateRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewReportRepository interviewReportRepository;
    private final CvRepository cvRepository;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final TokenBlacklistService tokenBlacklistService;
    private final EmailService emailService;
    private final QuizAttemptRepository quizAttemptRepository;
    private final FlashcardAttemptItemRepository flashcardAttemptItemRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminCandidateResponse> getCandidates(String search, String status, String career, Pageable pageable) {
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("role"), Role.CANDIDATE));

            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                try {
                    AccountStatus accountStatus = AccountStatus.valueOf(status.toUpperCase().trim());
                    predicates.add(cb.equal(root.get("status"), accountStatus));
                } catch (IllegalArgumentException ignored) {
                }
            }

            if (search != null && !search.isBlank()) {
                String searchPattern = "%" + search.toLowerCase().trim() + "%";
                Predicate fullNamePredicate = cb.like(cb.lower(root.get("fullName")), searchPattern);
                Predicate emailPredicate = cb.like(cb.lower(root.get("email")), searchPattern);
                predicates.add(cb.or(fullNamePredicate, emailPredicate));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<User> userPage = userRepository.findAll(spec, pageable);
        List<User> users = userPage.getContent();
        if (users.isEmpty()) {
            return new PageImpl<>(Collections.emptyList(), pageable, userPage.getTotalElements());
        }

        Set<UUID> userIds = users.stream().map(User::getId).collect(Collectors.toSet());

        Map<UUID, Candidate> candidateMap = candidateRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(Candidate::getId, c -> c));

        Map<UUID, Integer> interviewCountMap = new HashMap<>();
        for (Object[] row : interviewSessionRepository.countByCandidateIds(userIds)) {
            interviewCountMap.put((UUID) row[0], ((Number) row[1]).intValue());
        }

        Map<UUID, Integer> cvCountMap = new HashMap<>();
        for (Object[] row : cvRepository.countByCandidateIds(userIds)) {
            cvCountMap.put((UUID) row[0], ((Number) row[1]).intValue());
        }

        List<AdminCandidateResponse> candidateResponses = users.stream()
                .map(u -> {
                    Candidate c = candidateMap.get(u.getId());
                    int interviewsCount = interviewCountMap.getOrDefault(u.getId(), 0);
                    int cvsCount = cvCountMap.getOrDefault(u.getId(), 0);

                    return AdminCandidateResponse.builder()
                            .id(u.getId())
                            .email(u.getEmail())
                            .fullName(u.getFullName())
                            .phone(c != null ? c.getPhone() : null)
                            .avatar(c != null ? c.getAvatar() : null)
                            .status(u.getStatus().name())
                            .positionGoal(c != null && c.getPositionGoal() != null ? c.getPositionGoal().name() : null)
                            .totalInterviews(interviewsCount)
                            .totalCvEvaluations(cvsCount)
                            .createdAt(u.getCreatedAt())
                            .reengagementSentAt(c != null ? c.getReengagementSentAt() : null)
                            .build();
                })
                .collect(Collectors.toList());

        return new PageImpl<>(candidateResponses, pageable, userPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminCandidateDetailResponse getCandidateDetail(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND,
                        "Không tìm thấy người dùng với ID: " + id));

        Candidate candidate = candidateRepository.findById(id).orElse(null);
        CandidateProfile profile = candidateProfileRepository.findById(id).orElse(null);

        // 1. Phỏng vấn
        List<InterviewSession> sessions = interviewSessionRepository.findByCandidateIdOrderByCreatedAtDesc(id);
        int totalInterviews = sessions.size();
        int completedInterviews = 0;
        double sumInterviewScore = 0;
        int scoredInterviewsCount = 0;

        List<AdminCandidateDetailResponse.CandidateInterviewSummary> interviewSummaries = new ArrayList<>();
        for (InterviewSession s : sessions) {
            Float score = interviewReportRepository.findBySessionId(s.getId())
                    .map(InterviewReport::getOverallScore)
                    .orElse(null);

            if (score != null) {
                sumInterviewScore += score;
                scoredInterviewsCount++;
            }
            if ("COMPLETED".equalsIgnoreCase(s.getStatus().name())) {
                completedInterviews++;
            }

            // Duration format
            String duration = "N/A";
            if (s.getStartedAt() != null && s.getEndedAt() != null) {
                long seconds = java.time.Duration.between(s.getStartedAt(), s.getEndedAt()).getSeconds();
                long m = seconds / 60;
                long sec = seconds % 60;
                duration = m + "m " + sec + "s";
            } else if (s.getDurationMinutes() != null) {
                duration = s.getDurationMinutes() + "m 00s";
            }

            String modeDisplay = s.getMode() != null && s.getMode().name().contains("VIDEO") ? "Video Call" : "Text Chat";

            interviewSummaries.add(AdminCandidateDetailResponse.CandidateInterviewSummary.builder()
                    .id(s.getId())
                    .position(s.getPosition())
                    .level(s.getLevel())
                    .mode(modeDisplay)
                    .status(s.getStatus().name())
                    .overallScore(score != null ? Math.round(score * 10.0f) / 10.0f : null)
                    .duration(duration)
                    .createdAt(s.getCreatedAt())
                    .build());
        }

        Float avgInterviewScore = scoredInterviewsCount > 0
                ? Math.round((float) (sumInterviewScore / scoredInterviewsCount) * 10.0f) / 10.0f
                : null;

        // 2. CV ATS
        List<Cv> cvs = cvRepository.findByCandidateIdOrderByUploadedAtDesc(id);
        int totalCvs = cvs.size();
        Integer bestAtsScore = null;

        List<AdminCandidateDetailResponse.CandidateCvSummary> cvSummaries = new ArrayList<>();
        for (Cv c : cvs) {
            var analysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(c.getId());
            Integer score = analysisOpt.map(a -> a.getScore() != null ? Math.round(a.getScore()) : null).orElse(null);
            String targetRole = analysisOpt.map(a -> a.getTargetPosition() != null && !a.getTargetPosition().isBlank() ? a.getTargetPosition() : "Software Engineer").orElse("Software Engineer");

            int missingCount = 0;
            if (analysisOpt.isPresent()) {
                String missingSkills = analysisOpt.get().getMissingSkills();
                if (missingSkills != null && !missingSkills.isBlank()) {
                    missingCount = missingSkills.split(",").length;
                }
            }

            if (score != null) {
                if (bestAtsScore == null || score > bestAtsScore) {
                    bestAtsScore = score;
                }
            }

            cvSummaries.add(AdminCandidateDetailResponse.CandidateCvSummary.builder()
                    .id(c.getId())
                    .originalFileName(c.getFileName())
                    .targetRole(targetRole)
                    .matchScore(score)
                    .missingKeywordsCount(missingCount)
                    .uploadedAt(c.getUploadedAt())
                    .build());
        }

        // 3. Quiz & Flashcards
        int completedQuizzes = (int) quizAttemptRepository.countByCandidateId(id);
        Double avgQuizDb = quizAttemptRepository.getAverageScoreByCandidateId(id);
        Float avgQuizScore = avgQuizDb != null ? Math.round(avgQuizDb.floatValue() * 10.0f) / 10.0f : null;

        int masteredFlashcards = (int) flashcardAttemptItemRepository.countMasteredCardsByCandidate(id);

        AdminCandidateDetailResponse.CandidateStatsSummary statsSummary = AdminCandidateDetailResponse.CandidateStatsSummary.builder()
                .totalInterviews(totalInterviews)
                .completedInterviews(completedInterviews)
                .avgInterviewScore(avgInterviewScore)
                .totalCvEvaluations(totalCvs)
                .bestAtsScore(bestAtsScore)
                .completedQuizzes(completedQuizzes)
                .avgQuizScore(avgQuizScore)
                .masteredFlashcards(masteredFlashcards)
                .build();

                boolean hasAuthAccount = authAccountRepository.existsByUserId(user.getId());
        boolean isEmailVerified = (user.getStatus() != AccountStatus.INACTIVE) || hasAuthAccount;

        return AdminCandidateDetailResponse.builder()
                .emailVerified(isEmailVerified)
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(candidate != null ? candidate.getPhone() : null)
                .avatar(candidate != null ? candidate.getAvatar() : null)
                .status(user.getStatus().name())
                .positionGoal(
                        candidate != null && candidate.getPositionGoal() != null ? candidate.getPositionGoal().name()
                                : null)
                .address(profile != null ? profile.getAddress() : null)
                .bio(profile != null ? profile.getBio() : null)
                .education(profile != null ? profile.getEducation() : null)
                .experience(profile != null ? profile.getExperience() : null)
                .createdAt(user.getCreatedAt())
                .reengagementSentAt(candidate != null ? candidate.getReengagementSentAt() : null)
                .stats(statsSummary)
                .interviews(interviewSummaries)
                .cvs(cvSummaries)
                .build();
    }

    @Override
    @Transactional
    public AdminCandidateResponse updateCandidateStatus(UUID id, UpdateCandidateStatusRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng"));

        AccountStatus newStatus = AccountStatus.valueOf(request.getStatus().toUpperCase());
        user.setStatus(newStatus);
        userRepository.save(user);

        if (newStatus == AccountStatus.LOCKED) {
            tokenBlacklistService.deleteRefreshToken(id);
            tokenBlacklistService.blacklistUser(id);
            log.info("Admin locked user ID: {} and revoked all active tokens", id);
        } else {
            tokenBlacklistService.unblacklistUser(id);
            log.info("Admin unlocked user ID: {}", id);
        }

        Candidate c = candidateRepository.findById(id).orElse(null);
        long interviewsCount = interviewSessionRepository.countByCandidateId(id);
        long cvsCount = cvRepository.countByCandidateId(id);

        return AdminCandidateResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(c != null ? c.getPhone() : null)
                .avatar(c != null ? c.getAvatar() : null)
                .status(user.getStatus().name())
                .positionGoal(c != null && c.getPositionGoal() != null ? c.getPositionGoal().name() : null)
                .totalInterviews((int) interviewsCount)
                .totalCvEvaluations((int) cvsCount)
                .createdAt(user.getCreatedAt())
                .reengagementSentAt(c != null ? c.getReengagementSentAt() : null)
                .build();
    }

    @Override
    @Transactional
    public void deleteCandidate(UUID id) {
        if (!userRepository.existsById(id)) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với ID: " + id);
        }
        tokenBlacklistService.deleteRefreshToken(id);
        tokenBlacklistService.blacklistUser(id);
        userRepository.deleteById(id);
        log.info("Admin deleted user ID: {}", id);
    }

    @Override
    @Transactional
    public void sendReengageEmail(SendReengageEmailRequest request) {
        List<UUID> candidateIds = request.getCandidateIds();
        if (candidateIds == null || candidateIds.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Danh sách ứng viên không được để trống");
        }

        List<Candidate> candidates = candidateRepository.findAllById(candidateIds);
        Instant now = Instant.now();

        for (Candidate candidate : candidates) {
            User user = userRepository.findById(candidate.getId()).orElse(null);
            if (user != null && user.getEmail() != null && !user.getEmail().isBlank()) {
                try {
                    emailService.sendReengagementEmail(
                            user.getEmail(),
                            user.getFullName(),
                            request.getSubject(),
                            request.getMessage()
                    );
                    candidate.setReengagementSentAt(now);
                    candidateRepository.save(candidate);
                    log.info("Sent re-engagement email to candidate ID: {}, email: {}", candidate.getId(), user.getEmail());
                } catch (Exception e) {
                    log.error("Failed to send re-engagement email to candidate ID: {}", candidate.getId(), e);
                }
            }
        }
    }
}
