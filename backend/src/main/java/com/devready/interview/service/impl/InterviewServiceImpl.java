package com.devready.interview.service.impl;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.dto.request.FinishInterviewRequest;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.response.InterviewAnswerResponse;
import com.devready.interview.dto.response.InterviewQuestionResponse;
import com.devready.interview.dto.response.InterviewReportResponse;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.entity.InterviewAnswer;
import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.entity.InterviewReport;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.*;
import com.devready.interview.repository.InterviewAnswerRepository;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.repository.InterviewQuestionRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.interview.service.InterviewQuestionBankService;
import com.devready.interview.service.InterviewService;
import com.devready.interview.service.InterviewStateMachine;
import com.devready.interview.service.InterviewStreamingService;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.entity.CvData;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewServiceImpl implements InterviewService {

    private final CandidateRepository candidateRepository;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final InterviewAnswerRepository answerRepository;
    private final InterviewReportRepository reportRepository;
    private final InterviewQuestionBankRepository questionBankRepository;
    private final InterviewQuestionBankService questionBankService;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final CvDataRepository cvDataRepository;

    private final InterviewAiEngine aiEngine;
    private final InterviewStateMachine stateMachine;
    private final InterviewStreamingService streamingService;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public InterviewSessionResponse startInterview(UUID candidateId, StartInterviewRequest request) {
        if (candidateId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Candidate ID không hợp lệ");
        }

        // 0. Đảm bảo bản ghi Candidate tồn tại trong database (tránh lỗi khóa ngoại interview_sessions_candidate_id_fkey)
        if (candidateRepository != null && !candidateRepository.existsById(candidateId)) {
            candidateRepository.save(Candidate.builder().id(candidateId).build());
        }

        String cvSkills = extractCvSkills(request.getCvId());
        String cvExperience = extractCvExperience(request.getCvId());
        String cvMissingSkills = extractCvMissingSkills(request.getCvId());

        log.info(">>> [Interview] Khởi tạo phiên phỏng vấn cho candidate: {} - Vị trí: {} - Level: {}",
                candidateId, request.getPosition(), request.getLevel());

        String safeTopic = request.getTopic() != null && request.getTopic().length() > 250
                ? request.getTopic().substring(0, 250)
                : request.getTopic();

        InterviewSession session = InterviewSession.builder()
                .candidateId(candidateId)
                .cvId(request.getCvId())
                .mode(request.getMode() != null ? request.getMode() : InterviewMode.VIDEO_CALL)
                .type(request.getType() != null ? request.getType() : InterviewType.FULL)
                .status(InterviewStatus.IN_PROGRESS)
                .position(request.getPosition())
                .level(request.getLevel())
                .topic(safeTopic)
                .currentStage(InterviewStage.GREETING)
                .currentQuestionIndex(0)
                .startedAt(Instant.now())
                .build();

        session = sessionRepository.save(session);

        // Xây dựng Bản đồ phỏng vấn thích ứng động bám sát CV (CV-Driven Interview Blueprint)
        List<GeneratedQuestionDto> generated = null;
        if (questionBankService != null) {
            try {
                InterviewBlueprintDto blueprint = questionBankService.buildInterviewBlueprint(
                        request.getPosition(),
                        request.getLevel(),
                        request.getTopic(),
                        cvSkills,
                        cvExperience,
                        cvMissingSkills
                );

                if (blueprint != null && blueprint.getPrioritizedQuestions() != null && !blueprint.getPrioritizedQuestions().isEmpty()) {
                    generated = new ArrayList<>();

                    // Câu 1: Warm-up chào hỏi & bám sát dự án thực tế trong CV
                    generated.add(GeneratedQuestionDto.builder()
                            .orderIndex(1)
                            .content(blueprint.getWarmUpContext() != null ? blueprint.getWarmUpContext() :
                                    String.format("Xin chào bạn! Rất vui được đồng hành cùng bạn trong buổi phỏng vấn vị trí %s (%s). Bạn hãy giới thiệu ngắn gọn về bản thân và kinh nghiệm lập trình nổi bật nhất nhé?", request.getPosition(), request.getLevel()))
                            .questionType("WARM_UP")
                            .category("Giới thiệu bản thân")
                            .expectedKeywords("kinh nghiệm, dự án, mục tiêu, vai trò")
                            .build());

                    // Câu 2 & 3: Các câu hỏi chuyên môn cốt lõi bám sát đúng Tech Stacks trong CV
                    int idx = 2;
                    for (InterviewQuestionBank b : blueprint.getPrioritizedQuestions()) {
                        if (idx > 4) break;
                        generated.add(GeneratedQuestionDto.builder()
                                .orderIndex(idx)
                                .content(b.getQuestion())
                                .questionType("TECHNICAL")
                                .category(b.getCategory())
                                .expectedKeywords(b.getTags() != null ? b.getTags() : b.getCategory())
                                .build());
                        idx++;
                    }

                    // Câu cuối: Behavioral STAR & Tình huống thực chiến
                    String situationalTopic = blueprint.getMatchedTechStacks().isEmpty() ? "dự án" : String.join(" / ", blueprint.getMatchedTechStacks().subList(0, Math.min(2, blueprint.getMatchedTechStacks().size())));
                    generated.add(GeneratedQuestionDto.builder()
                            .orderIndex(Math.max(idx, 5))
                            .content(String.format("Trong quá trình làm việc với %s, khi gặp sự cố bug phức tạp hoặc xung đột kỹ thuật trong nhóm, bạn đã xử lý và phối hợp giải quyết triệt để như thế nào theo mô hình STAR?", situationalTopic))
                            .questionType("BEHAVIORAL")
                            .category("Xử lý vấn đề & Teamwork STAR")
                            .expectedKeywords("STAR, debugging, trao đổi, tối ưu, kết quả")
                            .build());
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] Lỗi tạo Interview Blueprint từ Question Bank: {}", e.getMessage());
            }
        }

        if (generated == null || generated.isEmpty()) {
            generated = aiEngine.generateInitialQuestions(
                    request.getPosition(),
                    request.getLevel(),
                    request.getTopic(),
                    cvSkills
            );
        }

        List<InterviewQuestion> questions = new ArrayList<>();
        int defaultIdx = 1;
        for (GeneratedQuestionDto dto : generated) {
            String safeContent = dto.getContent() != null && !dto.getContent().isBlank()
                    ? dto.getContent()
                    : "Hãy chia sẻ về kinh nghiệm lập trình và kỹ năng thế mạnh của bạn.";
            String safeCategory = dto.getCategory() != null && dto.getCategory().length() > 90
                    ? dto.getCategory().substring(0, 90)
                    : dto.getCategory();
            int safeOrder = dto.getOrderIndex() != null ? dto.getOrderIndex() : defaultIdx;

            InterviewQuestion q = InterviewQuestion.builder()
                    .session(session)
                    .content(safeContent)
                    .questionType(parseQuestionType(dto.getQuestionType()))
                    .category(safeCategory)
                    .orderIndex(safeOrder)
                    .isFollowUp(false)
                    .expectedKeywords(dto.getExpectedKeywords())
                    .build();
            questions.add(q);
            defaultIdx++;
        }

        questions = questionRepository.saveAll(questions);
        
        // Không thay thế instance ArrayList mới vào session.setQuestions() để tránh lỗi Hibernate orphanRemoval
        if (session.getQuestions() != null) {
            session.getQuestions().clear();
            session.getQuestions().addAll(questions);
        }

        // Phát sự kiện bắt đầu phỏng vấn qua SSE (bọc try-catch an toàn để không làm rollback transaction)
        if (!questions.isEmpty()) {
            try {
                InterviewQuestion firstQ = questions.get(0);
                streamingService.sendEvent(session.getId(), "QUESTION_READY", Map.of(
                        "questionId", firstQ.getId().toString(),
                        "orderIndex", firstQ.getOrderIndex(),
                        "content", firstQ.getContent(),
                        "type", firstQ.getQuestionType().name()
                ));
            } catch (Exception sseEx) {
                log.warn(">>> [Interview] Gửi sự kiện SSE QUESTION_READY ban đầu không thành công: {}", sseEx.getMessage());
            }
        }

        return mapToSessionResponse(session);
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewSessionResponse getInterviewSession(UUID candidateId, UUID sessionId) {
        InterviewSession session = sessionRepository.findByIdAndCandidateIdWithQuestions(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        return mapToSessionResponse(session);
    }

    @Override
    @Transactional
    public InterviewAnswerResponse submitAnswer(UUID candidateId, UUID sessionId, SubmitAnswerRequest request) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        if (session.getStatus() == InterviewStatus.COMPLETED || session.getStatus() == InterviewStatus.CANCELLED) {
            throw new BusinessException(ErrorCode.INTERVIEW_ALREADY_FINISHED);
        }

        InterviewQuestion question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi với ID: " + request.getQuestionId()));

        if (!question.getSession().getId().equals(sessionId)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi không thuộc về phiên phỏng vấn này");
        }

        // 1. Lưu câu trả lời của ứng viên
        InterviewAnswer answer = answerRepository.findByQuestionId(question.getId())
                .orElseGet(() -> InterviewAnswer.builder().question(question).build());

        answer.setTranscriptText(request.getAnswerText());
        answer.setAudioUrl(request.getAudioUrl());
        answer.setDurationSeconds(request.getDurationSeconds() != null ? request.getDurationSeconds() : 0);

        // 2. Tra cứu Đáp án chuẩn (Ground Truth) từ Ngân hàng câu hỏi nếu có
        String groundTruthSummary = null;
        String groundTruthDetail = null;
        String groundTruthCode = null;

        if (questionBankRepository != null) {
            try {
                List<InterviewQuestionBank> matchedBank = questionBankRepository.findByCategoryIgnoreCase(question.getCategory() != null ? question.getCategory() : "");
                if (matchedBank.isEmpty()) {
                    matchedBank = questionBankRepository.findAll();
                }

                String qContent = question.getContent() != null ? question.getContent().toLowerCase() : "";
                for (InterviewQuestionBank b : matchedBank) {
                    String bQ = b.getQuestion() != null ? b.getQuestion().toLowerCase() : "";
                    if (qContent.contains(bQ.substring(0, Math.min(25, bQ.length()))) || bQ.contains(qContent.substring(0, Math.min(25, qContent.length())))) {
                        groundTruthSummary = b.getAnswerSummary();
                        groundTruthDetail = b.getAnswerDetail();
                        groundTruthCode = b.getCodeExamples();
                        break;
                    }
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] Lỗi tra cứu Ground Truth từ Question Bank: {}", e.getMessage());
            }
        }

        // Chấm điểm tức thì & phát hiện Dynamic Follow-up có đối chiếu Đáp án chuẩn
        AnswerEvaluationResult evaluation = aiEngine.evaluateAnswer(
                session.getPosition(),
                session.getLevel(),
                question.getContent(),
                request.getAnswerText(),
                Boolean.TRUE.equals(question.getIsFollowUp()),
                groundTruthSummary,
                groundTruthDetail,
                groundTruthCode
        );

        String optimalAnswer = evaluation.getSuggestedAnswer();
        if (groundTruthSummary != null && !groundTruthSummary.isBlank()) {
            StringBuilder sb = new StringBuilder();
            sb.append(groundTruthSummary);
            if (groundTruthDetail != null && !groundTruthDetail.isBlank()) {
                sb.append("\n\n*Chi tiết & Điểm bẫy kỹ thuật:*\n").append(groundTruthDetail);
            }
            optimalAnswer = sb.toString();
        }

        answer.setScore(evaluation.getScore());
        answer.setFeedback(evaluation.getFeedback());
        answer.setSuggestedAnswer(optimalAnswer);
        answer = answerRepository.save(answer);

        // 3. Xử lý tạo câu hỏi phụ đào sâu (Follow-up Question) nếu có
        boolean hasFollowUp = Boolean.TRUE.equals(evaluation.getHasFollowUp())
                && evaluation.getFollowUpQuestion() != null
                && !Boolean.TRUE.equals(question.getIsFollowUp());

        if (hasFollowUp) {
            List<InterviewQuestion> allQuestions = questionRepository.findBySessionIdOrderByOrderIndexAsc(sessionId);
            int nextOrderIndex = allQuestions.size() + 1;

            InterviewQuestion followUpQuestion = InterviewQuestion.builder()
                    .session(session)
                    .content(evaluation.getFollowUpQuestion())
                    .questionType(QuestionType.FOLLOW_UP)
                    .category("Hỏi xoáy chuyên sâu (Follow-up)")
                    .orderIndex(nextOrderIndex)
                    .isFollowUp(true)
                    .parentQuestionId(question.getId())
                    .expectedKeywords("Thực tế, nguyên lý, tối ưu")
                    .build();

            followUpQuestion = questionRepository.save(followUpQuestion);

            // Gửi câu hỏi Follow-up qua luồng SSE
            streamingService.sendEvent(sessionId, "FOLLOW_UP_QUESTION", Map.of(
                    "questionId", followUpQuestion.getId() != null ? followUpQuestion.getId().toString() : "",
                    "orderIndex", followUpQuestion.getOrderIndex(),
                    "content", followUpQuestion.getContent(),
                    "parentQuestionId", question.getId() != null ? question.getId().toString() : ""
            ));
        }

        // 4. Cập nhật máy trạng thái FSM
        int updatedIndex = session.getCurrentQuestionIndex() + 1;
        session.setCurrentQuestionIndex(updatedIndex);

        List<InterviewQuestion> currentQuestions = questionRepository.findBySessionIdOrderByOrderIndexAsc(sessionId);
        InterviewStage nextStage = stateMachine.determineNextStage(
                session.getCurrentStage(),
                updatedIndex,
                currentQuestions.size(),
                hasFollowUp
        );

        session.setCurrentStage(nextStage);
        if (stateMachine.isSessionCompleted(nextStage)) {
            session.setStatus(InterviewStatus.COMPLETED);
            session.setEndedAt(Instant.now());
        }

        sessionRepository.save(session);

        // 5. Broadcast tiến độ và nhận xét qua SSE
        int progress = stateMachine.calculateProgressPercentage(nextStage, updatedIndex, currentQuestions.size());
        String stageTitle = stateMachine.getStageTitle(nextStage);
        streamingService.broadcastStageChange(sessionId, nextStage, stageTitle, progress);

        streamingService.sendEvent(sessionId, "EVALUATION_DONE", Map.of(
                "questionId", question.getId().toString(),
                "score", answer.getScore(),
                "feedback", answer.getFeedback(),
                "suggestedAnswer", answer.getSuggestedAnswer()
        ));

        // Tự động phát sự kiện chuyển sang câu hỏi tiếp theo hoặc hoàn tất
        if (updatedIndex < currentQuestions.size() && !stateMachine.isSessionCompleted(nextStage)) {
            InterviewQuestion nextQ = currentQuestions.get(updatedIndex);
            streamingService.sendEvent(sessionId, "QUESTION_READY", Map.of(
                    "questionId", nextQ.getId().toString(),
                    "orderIndex", nextQ.getOrderIndex(),
                    "content", nextQ.getContent(),
                    "type", nextQ.getQuestionType().name(),
                    "category", nextQ.getCategory() != null ? nextQ.getCategory() : "Chuyên môn"
            ));
        } else if (stateMachine.isSessionCompleted(nextStage)) {
            streamingService.sendEvent(sessionId, "INTERVIEW_COMPLETED", Map.of(
                    "sessionId", sessionId.toString(),
                    "message", "Phiên phỏng vấn đã hoàn tất thành công!"
            ));
        }

        return mapToAnswerResponse(answer);
    }

    @Override
    @Transactional
    public InterviewReportResponse finishInterview(UUID candidateId, UUID sessionId, FinishInterviewRequest request) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        session.setStatus(InterviewStatus.COMPLETED);
        session.setCurrentStage(InterviewStage.COMPLETED);
        session.setEndedAt(Instant.now());
        sessionRepository.save(session);

        boolean isTextChat = session.getMode() == InterviewMode.TEXT_CHAT;
        float focusScore = isTextChat ? 0.0f : (request != null && request.getFocusScore() != null ? request.getFocusScore() : 100.0f);
        float attireScore = isTextChat ? 0.0f : (request != null && request.getAttireScore() != null ? request.getAttireScore() : 100.0f);

        // Tập hợp toàn bộ lịch sử câu hỏi & câu trả lời
        List<InterviewQuestion> questions = questionRepository.findBySessionIdOrderByOrderIndexAsc(sessionId);
        List<InterviewLogEntry> logs = new ArrayList<>();

        for (InterviewQuestion q : questions) {
            Optional<InterviewAnswer> ansOpt = answerRepository.findByQuestionId(q.getId());
            logs.add(InterviewLogEntry.builder()
                    .questionIndex(q.getOrderIndex())
                    .questionText(q.getContent())
                    .questionType(q.getQuestionType().name())
                    .isFollowUp(q.getIsFollowUp())
                    .answerText(ansOpt.map(InterviewAnswer::getTranscriptText).orElse("Chưa trả lời"))
                    .score(ansOpt.map(InterviewAnswer::getScore).orElse(0.0f))
                    .feedback(ansOpt.map(InterviewAnswer::getFeedback).orElse(""))
                    .durationSeconds(ansOpt.map(InterviewAnswer::getDurationSeconds).orElse(0))
                    .build());
        }

        // Tích hợp điểm chấm CV ATS vào phiên phỏng vấn
        Float cvScore = null;
        String cvMatchDetails = null;
        if (session.getCvId() != null) {
            Optional<CvAnalysis> cvAnalysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(session.getCvId());
            if (cvAnalysisOpt.isPresent()) {
                CvAnalysis cvAnalysis = cvAnalysisOpt.get();
                cvScore = cvAnalysis.getScore();
                cvMatchDetails = String.format("Điểm ATS: %.0f | Format: %.0f | Kỹ năng: %.0f | Kinh nghiệm: %.0f",
                        cvAnalysis.getScore() != null ? cvAnalysis.getScore() : 0.0f,
                        cvAnalysis.getFormatScore() != null ? cvAnalysis.getFormatScore() : 0.0f,
                        cvAnalysis.getSkillsScore() != null ? cvAnalysis.getSkillsScore() : 0.0f,
                        cvAnalysis.getExperienceScore() != null ? cvAnalysis.getExperienceScore() : 0.0f);
            } else {
                cvScore = 80.0f; // Mặc định điểm CV hợp lệ khi nộp
            }
        }

        // Gọi AI Engine tổng hợp báo cáo STAR Report
        InterviewReportResult reportResult = aiEngine.generateFinalReport(
                session.getPosition(),
                session.getLevel(),
                logs,
                focusScore,
                attireScore
        );

        InterviewReport report = reportRepository.findBySessionId(sessionId)
                .orElseGet(() -> InterviewReport.builder().session(session).build());

        report.setOverallScore(reportResult.getOverallScore());
        report.setTechnicalScore(reportResult.getTechnicalScore());
        report.setProblemSolvingScore(reportResult.getProblemSolvingScore());
        report.setCommunicationScore(reportResult.getCommunicationScore());
        report.setConfidenceScore(reportResult.getConfidenceScore());
        report.setFocusScore(focusScore);
        report.setAttireScore(attireScore);
        report.setCvScore(cvScore);
        report.setCvMatchDetails(cvMatchDetails);
        report.setRecommendation(parseRecommendation(reportResult.getRecommendation()));
        report.setOverallSummary(reportResult.getOverallSummary());
        report.setStrengths(writeJsonString(reportResult.getStrengths()));
        report.setWeaknesses(writeJsonString(reportResult.getWeaknesses()));
        report.setStarBreakdown(writeJsonString(reportResult.getStarBreakdown()));
        report.setActionPlan(writeJsonString(reportResult.getActionPlan()));

        report = reportRepository.save(report);

        // Đóng luồng kết nối SSE
        streamingService.completeStream(sessionId);

        return mapToReportResponse(report);
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewReportResponse getInterviewReport(UUID candidateId, UUID sessionId) {
        sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        InterviewReport report = reportRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Chưa có báo cáo đánh giá cho phiên phỏng vấn ID: " + sessionId));

        return mapToReportResponse(report);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewSessionResponse> getCandidateInterviewHistory(UUID candidateId) {
        List<InterviewSession> sessions = sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
        return sessions.stream().map(this::mapToSessionResponse).toList();
    }

    private String extractCvSkills(UUID cvId) {
        if (cvId == null) return "Java, Spring Boot, SQL, REST API";
        try {
            Optional<CvAnalysis> analysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId);
            if (analysisOpt.isPresent()) {
                CvAnalysis a = analysisOpt.get();
                if (a.getMatchedSkills() != null && !a.getMatchedSkills().isBlank()) {
                    return a.getMatchedSkills();
                }
            }
            Optional<CvData> dataOpt = cvDataRepository.findByCvId(cvId);
            if (dataOpt.isPresent()) {
                CvData d = dataOpt.get();
                if (d.getSkills() != null && !d.getSkills().isBlank()) {
                    return d.getSkills();
                }
                if (d.getExtractedText() != null) {
                    String raw = d.getExtractedText();
                    return raw.length() > 500 ? raw.substring(0, 500) : raw;
                }
            }
        } catch (Exception e) {
            log.warn(">>> [Interview] Không thể trích xuất kỹ năng từ CV {}: {}", cvId, e.getMessage());
        }
        return "Java, Spring Boot, Microservices, PostgreSQL";
    }

    private String extractCvExperience(UUID cvId) {
        if (cvId == null) return "";
        try {
            Optional<CvData> dataOpt = cvDataRepository.findByCvId(cvId);
            if (dataOpt.isPresent()) {
                CvData d = dataOpt.get();
                if (d.getExperience() != null && !d.getExperience().isBlank()) {
                    return d.getExperience();
                }
                if (d.getExtractedText() != null) {
                    return d.getExtractedText();
                }
            }
        } catch (Exception e) {
            log.warn(">>> [Interview] Lỗi trích xuất kinh nghiệm từ CV {}: {}", cvId, e.getMessage());
        }
        return "";
    }

    private String extractCvMissingSkills(UUID cvId) {
        if (cvId == null) return "";
        try {
            Optional<CvAnalysis> analysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId);
            if (analysisOpt.isPresent()) {
                CvAnalysis a = analysisOpt.get();
                if (a.getMissingSkills() != null && !a.getMissingSkills().isBlank()) {
                    return a.getMissingSkills();
                }
            }
        } catch (Exception e) {
            log.warn(">>> [Interview] Lỗi trích xuất missing skills từ CV {}: {}", cvId, e.getMessage());
        }
        return "";
    }

    private InterviewSessionResponse mapToSessionResponse(InterviewSession session) {
        List<InterviewQuestion> qList = session.getQuestions() != null ? session.getQuestions() :
                questionRepository.findBySessionIdOrderByOrderIndexAsc(session.getId());

        int total = qList.size();
        int progress = stateMachine.calculateProgressPercentage(session.getCurrentStage(), session.getCurrentQuestionIndex(), total);
        String stageTitle = stateMachine.getStageTitle(session.getCurrentStage());

        List<InterviewQuestionResponse> qResponses = qList.stream()
                .map(this::mapToQuestionResponse)
                .toList();

        Float overallScore = null;
        if (session.getStatus() == InterviewStatus.COMPLETED) {
            Optional<InterviewReport> reportOpt = reportRepository.findBySessionId(session.getId());
            if (reportOpt.isPresent()) {
                overallScore = reportOpt.get().getOverallScore();
            }
        }

        return InterviewSessionResponse.builder()
                .id(session.getId())
                .candidateId(session.getCandidateId())
                .cvId(session.getCvId())
                .mode(session.getMode())
                .type(session.getType())
                .status(session.getStatus())
                .position(session.getPosition())
                .level(session.getLevel())
                .topic(session.getTopic())
                .currentStage(session.getCurrentStage())
                .currentStageTitle(stageTitle)
                .currentQuestionIndex(session.getCurrentQuestionIndex())
                .totalQuestions(total)
                .progressPercentage(progress)
                .overallScore(overallScore)
                .startedAt(session.getStartedAt())
                .endedAt(session.getEndedAt())
                .createdAt(session.getCreatedAt())
                .questions(qResponses)
                .build();
    }

    private InterviewQuestionResponse mapToQuestionResponse(InterviewQuestion q) {
        InterviewAnswerResponse ansResponse = null;
        if (q.getAnswers() != null && !q.getAnswers().isEmpty()) {
            ansResponse = mapToAnswerResponse(q.getAnswers().get(0));
        } else {
            Optional<InterviewAnswer> ansOpt = answerRepository.findByQuestionId(q.getId());
            if (ansOpt.isPresent()) {
                ansResponse = mapToAnswerResponse(ansOpt.get());
            }
        }

        return InterviewQuestionResponse.builder()
                .id(q.getId())
                .sessionId(q.getSession().getId())
                .content(q.getContent())
                .questionType(q.getQuestionType())
                .category(q.getCategory())
                .orderIndex(q.getOrderIndex())
                .isFollowUp(q.getIsFollowUp())
                .parentQuestionId(q.getParentQuestionId())
                .expectedKeywords(q.getExpectedKeywords())
                .answer(ansResponse)
                .createdAt(q.getCreatedAt())
                .build();
    }

    private InterviewAnswerResponse mapToAnswerResponse(InterviewAnswer a) {
        if (a == null) return null;
        return InterviewAnswerResponse.builder()
                .id(a.getId())
                .questionId(a.getQuestion() != null ? a.getQuestion().getId() : null)
                .transcriptText(a.getTranscriptText())
                .audioUrl(a.getAudioUrl())
                .durationSeconds(a.getDurationSeconds())
                .score(a.getScore())
                .feedback(a.getFeedback())
                .suggestedAnswer(a.getSuggestedAnswer())
                .answeredAt(a.getAnsweredAt())
                .build();
    }

    private InterviewReportResponse mapToReportResponse(InterviewReport r) {
        return InterviewReportResponse.builder()
                .id(r.getId())
                .sessionId(r.getSession().getId())
                .overallScore(r.getOverallScore())
                .technicalScore(r.getTechnicalScore())
                .problemSolvingScore(r.getProblemSolvingScore())
                .communicationScore(r.getCommunicationScore())
                .confidenceScore(r.getConfidenceScore())
                .focusScore(r.getFocusScore())
                .attireScore(r.getAttireScore())
                .cvScore(r.getCvScore())
                .cvMatchDetails(r.getCvMatchDetails())
                .recommendation(r.getRecommendation())
                .strengths(readJsonList(r.getStrengths()))
                .weaknesses(readJsonList(r.getWeaknesses()))
                .overallSummary(r.getOverallSummary())
                .starBreakdown(readJsonList(r.getStarBreakdown()))
                .actionPlan(readJsonList(r.getActionPlan()))
                .evaluatedAt(r.getEvaluatedAt())
                .build();
    }

    private QuestionType parseQuestionType(String str) {
        if (str == null) return QuestionType.TECHNICAL;
        try {
            return QuestionType.valueOf(str.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return QuestionType.TECHNICAL;
        }
    }

    private HireRecommendation parseRecommendation(String str) {
        if (str == null) return HireRecommendation.HIRE;
        try {
            return HireRecommendation.valueOf(str.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return HireRecommendation.HIRE;
        }
    }

    private String writeJsonString(List<String> list) {
        if (list == null || list.isEmpty()) return "[]";
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> readJsonList(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
