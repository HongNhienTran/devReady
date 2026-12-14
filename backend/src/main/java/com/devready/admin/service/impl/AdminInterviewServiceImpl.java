package com.devready.admin.service.impl;

import com.devready.admin.dto.response.AdminInterviewDetailResponse;
import com.devready.admin.dto.response.AdminInterviewSessionResponse;
import com.devready.admin.service.AdminInterviewService;
import com.devready.auth.entity.User;
import com.devready.auth.repository.UserRepository;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.entity.InterviewAnswer;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewReport;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.repository.InterviewAnswerRepository;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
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
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminInterviewServiceImpl implements AdminInterviewService {

    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewQuestionRepository interviewQuestionRepository;
    private final InterviewAnswerRepository interviewAnswerRepository;
    private final InterviewReportRepository interviewReportRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminInterviewSessionResponse> getInterviewSessions(String search, String status, String position, Pageable pageable) {
        final List<UUID> matchingCandidateIds;
        if (search != null && !search.isBlank()) {
            matchingCandidateIds = userRepository.findIdsBySearch(search.trim());
            if (matchingCandidateIds.isEmpty()) {
                return Page.empty(pageable);
            }
        } else {
            matchingCandidateIds = null;
        }

        Specification<InterviewSession> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (matchingCandidateIds != null) {
                predicates.add(root.get("candidateId").in(matchingCandidateIds));
            }

            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                try {
                    InterviewStatus interviewStatus = InterviewStatus.valueOf(status.toUpperCase().trim());
                    predicates.add(cb.equal(root.get("status"), interviewStatus));
                } catch (IllegalArgumentException ignored) {
                }
            }

            if (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position)) {
                predicates.add(cb.equal(cb.lower(root.get("position")), position.toLowerCase().trim()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<InterviewSession> sessionPage = interviewSessionRepository.findAll(spec, pageable);
        List<InterviewSession> sessions = sessionPage.getContent();
        if (sessions.isEmpty()) {
            return new PageImpl<>(Collections.emptyList(), pageable, sessionPage.getTotalElements());
        }

        Set<UUID> sessionIds = sessions.stream()
                .map(InterviewSession::getId)
                .collect(Collectors.toSet());
        Set<UUID> candidateIds = sessions.stream()
                .map(InterviewSession::getCandidateId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<UUID, User> userMap = userRepository.findAllById(candidateIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u));

        Map<UUID, InterviewReport> reportMap = interviewReportRepository.findBySessionIdIn(sessionIds).stream()
                .collect(Collectors.toMap(r -> r.getSession().getId(), r -> r, (a, b) -> a));

        Map<UUID, Integer> totalQuestionsMap = new HashMap<>();
        for (Object[] row : interviewQuestionRepository.countQuestionsBySessionIds(sessionIds)) {
            totalQuestionsMap.put((UUID) row[0], ((Number) row[1]).intValue());
        }

        Map<UUID, Integer> answeredQuestionsMap = new HashMap<>();
        for (Object[] row : interviewAnswerRepository.countAnsweredQuestionsBySessionIds(sessionIds)) {
            answeredQuestionsMap.put((UUID) row[0], ((Number) row[1]).intValue());
        }

        List<AdminInterviewSessionResponse> responses = sessions.stream()
                .map(s -> {
                    User candidate = userMap.get(s.getCandidateId());
                    String candidateName = candidate != null ? candidate.getFullName() : "Ứng viên";
                    String candidateEmail = candidate != null ? candidate.getEmail() : "";

                    InterviewReport report = reportMap.get(s.getId());
                    Float overallScore = report != null ? report.getOverallScore() : null;

                    long duration = 0;
                    if (s.getStartedAt() != null && s.getEndedAt() != null) {
                        duration = Duration.between(s.getStartedAt(), s.getEndedAt()).getSeconds();
                    }

                    int totalQuestions = totalQuestionsMap.getOrDefault(s.getId(), 0);
                    int answered = answeredQuestionsMap.getOrDefault(s.getId(), 0);

                    return AdminInterviewSessionResponse.builder()
                            .id(s.getId())
                            .candidateId(s.getCandidateId())
                            .candidateName(candidateName)
                            .candidateEmail(candidateEmail)
                            .position(s.getPosition())
                            .targetLevel(s.getLevel())
                            .interviewType(s.getMode() != null ? s.getMode().name() : "VIDEO_CALL")
                            .status(s.getStatus().name())
                            .totalQuestions(totalQuestions)
                            .answeredQuestions(answered)
                            .overallScore(overallScore)
                            .durationSeconds(duration)
                            .aiFeedbackSummary(report != null && report.getRecommendation() != null ? "Khuyến nghị: " + report.getRecommendation().name() : null)
                            .createdAt(s.getCreatedAt())
                            .updatedAt(s.getEndedAt() != null ? s.getEndedAt() : s.getCreatedAt())
                            .build();
                })
                .collect(Collectors.toList());

        return new PageImpl<>(responses, pageable, sessionPage.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminInterviewDetailResponse getSessionDetail(UUID id) {
        InterviewSession s = interviewSessionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn"));

        User candidate = userRepository.findById(s.getCandidateId()).orElse(null);
        String candidateName = candidate != null ? candidate.getFullName() : "Ứng viên";
        String candidateEmail = candidate != null ? candidate.getEmail() : "";

        long duration = 0;
        if (s.getStartedAt() != null && s.getEndedAt() != null) {
            duration = Duration.between(s.getStartedAt(), s.getEndedAt()).getSeconds();
        }

        // Câu hỏi và câu trả lời (batch fetch tránh N+1)
        List<InterviewQuestion> questions = interviewQuestionRepository.findActiveBySessionIdOrderByOrderIndexAsc(s.getId());
        Map<UUID, InterviewAnswer> answerMap = questions.isEmpty()
                ? Collections.emptyMap()
                : interviewAnswerRepository.findByQuestionIdIn(
                        questions.stream().map(InterviewQuestion::getId).collect(Collectors.toList())
                  ).stream().collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a, (a, b) -> a));

        List<AdminInterviewDetailResponse.QuestionDetail> questionDetails = questions.stream()
                .map(q -> {
                    InterviewAnswer ans = answerMap.get(q.getId());
                    return AdminInterviewDetailResponse.QuestionDetail.builder()
                            .id(q.getId())
                            .orderIndex(q.getOrderIndex())
                            .stage(q.getQuestionType() != null ? q.getQuestionType().name() : "")
                            .content(q.getContent())
                            .answer(ans != null ? ans.getTranscriptText() : null)
                            .score(ans != null ? ans.getScore() : null)
                            .feedback(ans != null ? ans.getFeedback() : null)
                            .build();
                })
                .collect(Collectors.toList());

        // Báo cáo đánh giá
        InterviewReport report = interviewReportRepository.findBySessionId(s.getId()).orElse(null);
        AdminInterviewDetailResponse.EvaluationReport evalReport = null;
        if (report != null) {
            evalReport = AdminInterviewDetailResponse.EvaluationReport.builder()
                    .overallScore(report.getOverallScore())
                    .technicalScore(report.getTechnicalScore())
                    .problemSolvingScore(report.getProblemSolvingScore())
                    .communicationScore(report.getCommunicationScore())
                    .focusScore(report.getFocusScore())
                    .attireScore(report.getAttireScore())
                    .recommendation(report.getRecommendation() != null ? report.getRecommendation().name() : "")
                    .summary(report.getCvMatchDetails())
                    .build();
        }

        return AdminInterviewDetailResponse.builder()
                .id(s.getId())
                .candidateId(s.getCandidateId())
                .candidateName(candidateName)
                .candidateEmail(candidateEmail)
                .position(s.getPosition())
                .targetLevel(s.getLevel())
                .interviewType(s.getMode() != null ? s.getMode().name() : "VIDEO_CALL")
                .status(s.getStatus().name())
                .startedAt(s.getStartedAt())
                .endedAt(s.getEndedAt())
                .durationSeconds(duration)
                .questions(questionDetails)
                .evaluation(evalReport)
                .build();
    }

    @Override
    @Transactional
    public void deleteSession(UUID id) {
        if (!interviewSessionRepository.existsById(id)) {
            throw new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn");
        }
        interviewSessionRepository.deleteById(id);
    }
}
