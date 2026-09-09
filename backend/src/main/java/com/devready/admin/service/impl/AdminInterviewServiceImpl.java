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
        Specification<InterviewSession> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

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

        Map<UUID, User> userMap = new HashMap<>();
        List<AdminInterviewSessionResponse> responses = sessionPage.getContent().stream()
                .map(s -> {
                    User candidate = userMap.computeIfAbsent(s.getCandidateId(), id -> userRepository.findById(id).orElse(null));
                    String candidateName = candidate != null ? candidate.getFullName() : "Ứng viên";
                    String candidateEmail = candidate != null ? candidate.getEmail() : "";

                    InterviewReport report = interviewReportRepository.findBySessionId(s.getId()).orElse(null);
                    Float overallScore = report != null ? report.getOverallScore() : null;

                    long duration = 0;
                    if (s.getStartedAt() != null && s.getEndedAt() != null) {
                        duration = Duration.between(s.getStartedAt(), s.getEndedAt()).getSeconds();
                    }

                    List<InterviewQuestion> questions = interviewQuestionRepository.findBySessionIdOrderByOrderIndexAsc(s.getId());
                    int answered = (int) questions.stream().filter(q -> !interviewAnswerRepository.findByQuestionId(q.getId()).isEmpty()).count();

                    return AdminInterviewSessionResponse.builder()
                            .id(s.getId())
                            .candidateId(s.getCandidateId())
                            .candidateName(candidateName)
                            .candidateEmail(candidateEmail)
                            .position(s.getPosition())
                            .targetLevel(s.getLevel())
                            .interviewType(s.getMode() != null ? s.getMode().name() : "VIDEO_CALL")
                            .status(s.getStatus().name())
                            .totalQuestions(questions.size())
                            .answeredQuestions(answered)
                            .overallScore(overallScore)
                            .durationSeconds(duration)
                            .aiFeedbackSummary(report != null && report.getRecommendation() != null ? "Khuyến nghị: " + report.getRecommendation().name() : null)
                            .createdAt(s.getCreatedAt())
                            .updatedAt(s.getEndedAt() != null ? s.getEndedAt() : s.getCreatedAt())
                            .build();
                })
                .filter(res -> {
                    if (search != null && !search.isBlank()) {
                        String q = search.trim().toLowerCase();
                        return res.getCandidateName().toLowerCase().contains(q) || res.getCandidateEmail().toLowerCase().contains(q);
                    }
                    return true;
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

        // Câu hỏi và câu trả lời
        List<InterviewQuestion> questions = interviewQuestionRepository.findBySessionIdOrderByOrderIndexAsc(s.getId());
        List<AdminInterviewDetailResponse.QuestionDetail> questionDetails = questions.stream()
                .map(q -> {
                    Optional<InterviewAnswer> ans = interviewAnswerRepository.findByQuestionId(q.getId());
                    return AdminInterviewDetailResponse.QuestionDetail.builder()
                            .id(q.getId())
                            .orderIndex(q.getOrderIndex())
                            .stage(q.getQuestionType() != null ? q.getQuestionType().name() : "")
                            .content(q.getContent())
                            .answer(ans.map(InterviewAnswer::getTranscriptText).orElse(null))
                            .score(ans.map(InterviewAnswer::getScore).orElse(null))
                            .feedback(ans.map(InterviewAnswer::getFeedback).orElse(null))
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
                    .confidenceScore(report.getConfidenceScore())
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
