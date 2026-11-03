package com.devready.admin.service.impl;

import com.devready.admin.dto.request.UpdateCandidateStatusRequest;
import com.devready.admin.dto.request.SendReengageEmailRequest;
import com.devready.notification.service.EmailService;
import com.devready.admin.dto.response.AdminCandidateDetailResponse;
import com.devready.admin.dto.response.AdminCandidateResponse;
import com.devready.admin.service.AdminCandidateService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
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
    private final CandidateRepository candidateRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewReportRepository interviewReportRepository;
    private final CvRepository cvRepository;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final TokenBlacklistService tokenBlacklistService;
    private final EmailService emailService;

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
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<User> userPage = userRepository.findAll(spec, pageable);

        List<AdminCandidateResponse> candidateResponses = userPage.getContent().stream()
                .map(this::mapToCandidateResponse)
                .filter(res -> {
                    if (career != null && !career.isBlank() && !"ALL".equalsIgnoreCase(career)) {
                        return career.equalsIgnoreCase(res.getPositionGoal());
                    }
                    return true;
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

        // Lịch sử phỏng vấn
        List<InterviewSession> sessions = interviewSessionRepository.findByCandidateIdOrderByCreatedAtDesc(id);
        List<AdminCandidateDetailResponse.CandidateInterviewSummary> interviewSummaries = sessions.stream()
                .map(s -> {
                    Float score = interviewReportRepository.findBySessionId(s.getId())
                            .map(InterviewReport::getOverallScore)
                            .orElse(null);

                    return AdminCandidateDetailResponse.CandidateInterviewSummary.builder()
                            .id(s.getId())
                            .position(s.getPosition())
                            .level(s.getLevel())
                            .status(s.getStatus().name())
                            .overallScore(score)
                            .createdAt(s.getCreatedAt())
                            .build();
                })
                .collect(Collectors.toList());

        // Lịch sử CVs
        List<Cv> cvs = cvRepository.findByCandidateIdOrderByUploadedAtDesc(id);
        List<AdminCandidateDetailResponse.CandidateCvSummary> cvSummaries = cvs.stream()
                .map(c -> {
                    Integer score = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(c.getId())
                            .map(a -> a.getScore() != null ? Math.round(a.getScore()) : null)
                            .orElse(null);

                    return AdminCandidateDetailResponse.CandidateCvSummary.builder()
                            .id(c.getId())
                            .originalFileName(c.getFileName())
                            .matchScore(score)
                            .uploadedAt(c.getUploadedAt())
                            .build();
                })
                .collect(Collectors.toList());

        return AdminCandidateDetailResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(candidate != null ? candidate.getPhone() : null)
                .avatar(candidate != null ? candidate.getAvatar() : null)
                .status(user.getStatus().name())
                .positionGoal(
                        candidate != null && candidate.getPositionGoal() != null ? candidate.getPositionGoal().name()
                                : null)
                .education(profile != null ? profile.getEducation() : null)
                .experience(profile != null ? profile.getExperience() : null)
                .createdAt(user.getCreatedAt())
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
            tokenBlacklistService.deleteRefreshToken(user.getId());
            tokenBlacklistService.blacklistUser(user.getId());
        } else if (newStatus == AccountStatus.ACTIVE) {
            tokenBlacklistService.unblacklistUser(user.getId());
        }

        return mapToCandidateResponse(user);
    }

    @Override
    @Transactional
    public void deleteCandidate(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng"));
        user.setStatus(AccountStatus.LOCKED);
        userRepository.save(user);

        tokenBlacklistService.deleteRefreshToken(user.getId());
        tokenBlacklistService.blacklistUser(user.getId());
    }

    @Override
    @Transactional
    public void sendReengageEmail(SendReengageEmailRequest request) {
        List<User> targetUsers;
        if (request.getCandidateIds() != null && !request.getCandidateIds().isEmpty()) {
            targetUsers = userRepository.findAllById(request.getCandidateIds());
        } else {
            targetUsers = userRepository.findAll().stream()
                    .filter(u -> u.getRole() == Role.CANDIDATE && u.getStatus() == AccountStatus.ACTIVE)
                    .filter(u -> {
                        Candidate c = candidateRepository.findById(u.getId()).orElse(null);
                        return c == null || c.getReengagementSentAt() == null;
                    })
                    .collect(Collectors.toList());
        }

        Instant now = Instant.now();
        for (User user : targetUsers) {
            try {
                emailService.sendReengagementEmail(
                        user.getEmail(),
                        user.getFullName(),
                        request.getSubject(),
                        request.getMessage());

                Candidate candidate = candidateRepository.findById(user.getId())
                        .orElseGet(() -> Candidate.builder().id(user.getId()).build());
                candidate.setReengagementSentAt(now);
                candidateRepository.save(candidate);
            } catch (Exception ex) {
                log.warn("Lỗi khi gửi email kích cầu tới {}: {}", user.getEmail(), ex.getMessage());
            }
        }
    }

    private AdminCandidateResponse mapToCandidateResponse(User user) {
        Candidate c = candidateRepository.findById(user.getId()).orElse(null);
        CandidateProfile p = candidateProfileRepository.findById(user.getId()).orElse(null);

        long interviewsCount = interviewSessionRepository.countByCandidateId(user.getId());
        long cvsCount = cvAnalysisRepository.countByCvCandidateId(user.getId());

        return AdminCandidateResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(c != null ? c.getPhone() : null)
                .avatar(c != null ? c.getAvatar() : null)
                .status(user.getStatus().name())
                .positionGoal(c != null && c.getPositionGoal() != null ? c.getPositionGoal().name() : null)
                .education(p != null ? p.getEducation() : null)
                .experience(p != null ? p.getExperience() : null)
                .totalInterviews(interviewsCount)
                .totalCvEvaluations(cvsCount)
                .createdAt(user.getCreatedAt())
                .reengagementSentAt(c != null ? c.getReengagementSentAt() : null)
                .build();
    }
}
