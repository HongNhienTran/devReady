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
import com.devready.resume.service.ResumeService;
import com.devready.resume.dto.response.CvAnalysisResponse;
import com.devready.resume.dto.request.EvaluateCvRequest;
import com.devready.interview.dto.response.RecommendedResourceDto;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.repository.QuizRepository;
import com.devready.learning.flashcard.entity.FlashcardSet;
import com.devready.learning.flashcard.repository.FlashcardSetRepository;
import org.springframework.data.domain.PageRequest;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.interview.dto.QuestionGenerationContext;
import com.devready.common.enums.InterviewModule;
import com.devready.interview.service.InterviewQuestionPlanner;
import com.devready.interview.service.QuestionDeduplicator;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.devready.interview.service.TextToSpeechService;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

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
    private final ResumeService resumeService;
    private final QuizRepository quizRepository;
    private final FlashcardSetRepository flashcardSetRepository;

    private final InterviewAiEngine aiEngine;
    private final InterviewStateMachine stateMachine;
    private final InterviewStreamingService streamingService;
    private final ObjectMapper objectMapper;
    private final InterviewQuestionPlanner questionPlanner;
    private final QuestionDeduplicator questionDeduplicator;
    private final TextToSpeechService textToSpeechService;

    @Override
    @Transactional
    public InterviewSessionResponse startInterview(UUID candidateId, StartInterviewRequest request) {
        if (candidateId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Candidate ID không hợp lệ");
        }
        if (request.getTopic() == null || request.getTopic().trim().isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Bản mô tả công việc (JD) hoặc chủ đề phỏng vấn không được để trống");
        }

        // 0. Đảm bảo bản ghi Candidate tồn tại trong database (tránh lỗi khóa ngoại interview_sessions_candidate_id_fkey)
        if (candidateRepository != null && !candidateRepository.existsById(candidateId)) {
            candidateRepository.save(Candidate.builder().id(candidateId).build());
        }

        String cvSkills = extractCvSkills(request.getCvId(), request.getPosition());
        String cvExperience = extractCvExperience(request.getCvId());
        String cvMissingSkills = extractCvMissingSkills(request.getCvId());

        log.info(">>> [Interview] Khởi tạo phiên phỏng vấn cho candidate: {} - Vị trí: {} - Level: {}",
                candidateId, request.getPosition(), request.getLevel());

        String safeTopic = request.getTopic() != null && request.getTopic().length() > 250
                ? request.getTopic().substring(0, 250)
                : request.getTopic();

        Map<String, Boolean> effectiveModules = request.getModules() != null ? new java.util.HashMap<>(request.getModules()) : new java.util.HashMap<>();
        if (request.getIncludeCoding() != null) {
            effectiveModules.put("CODING", request.getIncludeCoding());
            effectiveModules.put("coding", request.getIncludeCoding());
        }

        // 1. Xác định số lượng câu hỏi và phân bổ theo module (Mục 1 & 3)
        InterviewQuestionPlanner.InterviewPlan plan = questionPlanner.planInterview(
                request.getPosition(),
                request.getLevel(),
                request.getDurationMinutes(),
                effectiveModules
        );

        InterviewSession session = InterviewSession.builder()
                .candidateId(candidateId)
                .cvId(request.getCvId())
                .mode(request.getMode() != null ? request.getMode() : InterviewMode.VIDEO_CALL)
                .type(request.getType() != null ? request.getType() : InterviewType.FULL)
                .status(InterviewStatus.IN_PROGRESS)
                .position(request.getPosition())
                .level(request.getLevel())
                .topic(safeTopic)
                .durationMinutes(plan.getDurationMinutes())
                .activeModules(writeJsonString(plan.getModulePlans().keySet().stream().map(Enum::name).toList()))
                .unassessedCompetencies(writeJsonString(plan.getUnassessedCompetencies()))
                .currentStage(InterviewStage.WARM_UP)
                .currentQuestionIndex(0)
                .startedAt(Instant.now())
                .build();

        session = sessionRepository.save(session);

        // 2. Truy vấn question bank và chọn các câu hỏi phù hợp cho từng module (Mục 2 - Bước 2)
        Map<InterviewModule, List<InterviewQuestionBank>> bankQuestionsByModule = Collections.emptyMap();
        InterviewBlueprintDto blueprint = null;
        if (questionBankService != null) {
            try {
                blueprint = questionBankService.buildInterviewBlueprint(
                        request.getPosition(),
                        request.getLevel(),
                        request.getTopic(),
                        cvSkills,
                        cvExperience,
                        cvMissingSkills
                );
                bankQuestionsByModule = questionBankService.findQuestionsByModules(
                        request.getPosition(),
                        request.getLevel(),
                        request.getTopic(),
                        cvSkills,
                        plan.getEnabledModules()
                );
            } catch (Exception ex) {
                log.warn(">>> [InterviewService] Lỗi truy vấn câu hỏi theo module từ Question Bank: {}", ex.getMessage());
            }
        }

        List<GeneratedQuestionDto> chosenQuestions = new ArrayList<>();
        Map<InterviewModule, Integer> neededCountPerModule = new EnumMap<>(InterviewModule.class);
        Map<InterviewModule, List<String>> missingCompetenciesPerModule = new EnumMap<>(InterviewModule.class);
        Set<String> chosenQuestionContents = new HashSet<>();

        String candidateLvl = request.getLevel() != null ? request.getLevel().toUpperCase() : "FRESHER";
        boolean isIntern = candidateLvl.contains("INTERN");

        for (Map.Entry<InterviewModule, InterviewQuestionPlanner.ModulePlan> entry : plan.getModulePlans().entrySet()) {
            InterviewModule mod = entry.getKey();
            int targetCount = entry.getValue().getTargetQuestionCount();
            List<String> targetComps = entry.getValue().getTargetCompetencies();

            // Nếu module CODING không được bật (coding=false), tuyệt đối không chọn câu CODING
            if (mod == InterviewModule.CODING && !plan.getEnabledModules().contains(InterviewModule.CODING)) {
                continue;
            }

            List<InterviewQuestionBank> availableInBank = bankQuestionsByModule.getOrDefault(mod, Collections.emptyList());
            int pickedCount = 0;

            for (InterviewQuestionBank b : availableInBank) {
                if (pickedCount >= targetCount) break;
                if (!questionDeduplicator.isDuplicate(b.getQuestion(), chosenQuestionContents)) {
                    String comp = (targetComps != null && pickedCount < targetComps.size())
                            ? targetComps.get(pickedCount) : mod.getDescription();

                    chosenQuestions.add(GeneratedQuestionDto.builder()
                            .content(b.getQuestion())
                            .module(mod.name())
                            .competency(comp)
                            .questionType(b.getQuestionType() != null ? b.getQuestionType() : "TECHNICAL")
                            .category(b.getCategory())
                            .difficulty(b.getTargetLevel() != null ? b.getTargetLevel() : (isIntern ? "CƠ BẢN" : "TRUNG BÌNH"))
                            .expectedKeywords(b.getTags() != null ? b.getTags() : b.getCategory())
                            .sampleAnswer(formatBankSampleAnswer(b))
                            .rubric("1đ: Chưa đạt/Sai cơ bản; 2đ: Dưới trung bình; 3đ: Đạt chuẩn/Đủ ý cơ bản; 4đ: Phân tích tốt; 5đ: Xuất sắc, giải thích chuyên sâu")
                            .estimatedDurationMinutes(mod.getEstimatedDuration(candidateLvl))
                            .source("QUESTION_BANK")
                            .build());

                    chosenQuestionContents.add(b.getQuestion());
                    pickedCount++;
                }
            }

            // 3. Tính số câu hỏi còn thiếu cho từng module (Mục 2 - Bước 3)
            int missing = targetCount - pickedCount;
            if (missing > 0) {
                neededCountPerModule.put(mod, missing);
                if (targetComps != null && pickedCount < targetComps.size()) {
                    missingCompetenciesPerModule.put(mod, targetComps.subList(pickedCount, targetComps.size()));
                } else {
                    missingCompetenciesPerModule.put(mod, List.of(mod.getDescription()));
                }
            }
        }

        // 4. Chỉ gọi LLM để tạo phần còn thiếu (Mục 2 - Bước 4)
        int totalMissing = neededCountPerModule.values().stream().mapToInt(Integer::intValue).sum();
        if (totalMissing > 0 && aiEngine != null) {
            try {
                List<String> detectedProjects = (blueprint != null && blueprint.getDetectedProjects() != null)
                        ? blueprint.getDetectedProjects() : Collections.emptyList();
                List<String> matchedTechStacks = (blueprint != null && blueprint.getMatchedTechStacks() != null)
                        ? blueprint.getMatchedTechStacks()
                        : Arrays.stream(cvSkills.split("[,;]+")).map(String::trim).filter(s -> !s.isBlank()).toList();

                QuestionGenerationContext genContext = QuestionGenerationContext.builder()
                        .position(request.getPosition())
                        .level(request.getLevel())
                        .durationMinutes(plan.getDurationMinutes())
                        .enabledModules(plan.getEnabledModules())
                        .neededCountPerModule(neededCountPerModule)
                        .targetCompetenciesPerModule(missingCompetenciesPerModule)
                        .techStacks(matchedTechStacks)
                        .detectedProjects(detectedProjects)
                        .existingQuestionContentsToAvoid(new ArrayList<>(chosenQuestionContents))
                        .build();

                GeneratedQuestionBatchResult batchResult = aiEngine.generateMissingModuleQuestions(genContext);
                if (batchResult != null && batchResult.getQuestions() != null) {
                    for (GeneratedQuestionDto llmQ : batchResult.getQuestions()) {
                        InterviewModule m = InterviewModule.fromString(llmQ.getModule());
                        // Tuyệt đối không chọn câu CODING nếu coding=false
                        if (m == InterviewModule.CODING && !plan.getEnabledModules().contains(InterviewModule.CODING)) {
                            continue;
                        }

                        // 5. Kiểm tra câu hỏi mới trùng lặp với database và câu hỏi đã chọn (Mục 2 - Bước 5)
                        if (!questionDeduplicator.isDuplicate(llmQ.getContent(), chosenQuestionContents)) {
                            // 6. Validate nội dung, Position, Level, module, độ khó, đáp án, rubric, thời lượng (Mục 2 - Bước 6)
                            if (llmQ.getContent() != null && llmQ.getContent().trim().length() >= 15) {
                                if (llmQ.getEstimatedDurationMinutes() == null || llmQ.getEstimatedDurationMinutes() <= 0) {
                                    llmQ.setEstimatedDurationMinutes(m.getEstimatedDuration(candidateLvl));
                                }
                                if (llmQ.getRubric() == null || llmQ.getRubric().isBlank()) {
                                    llmQ.setRubric("1đ: Chưa đạt; 3đ: Đạt chuẩn; 5đ: Xuất sắc");
                                }
                                if (llmQ.getCompetency() == null || llmQ.getCompetency().isBlank()) {
                                    llmQ.setCompetency(m.getDescription());
                                }
                                llmQ.setSource("LLM_GENERATED");
                                chosenQuestions.add(llmQ);
                                chosenQuestionContents.add(llmQ.getContent());
                            }
                        }
                    }

                    if (batchResult.getUnfulfilledCompetencies() != null) {
                        for (String unfulfilled : batchResult.getUnfulfilledCompetencies()) {
                            plan.getUnassessedCompetencies().add(unfulfilled + " - NOT_ASSESSED");
                        }
                    }
                }
            } catch (Exception ex) {
                log.warn(">>> [InterviewService] Lỗi sinh câu hỏi bổ sung từ LLM: {}", ex.getMessage());
            }
        }

        // 7. Chỉ trả về bộ câu hỏi nằm trong giới hạn thời gian và số lượng mục tiêu (Mục 2 - Bước 7)
        double totalMinutes = 0.0;
        List<GeneratedQuestionDto> finalQuestions = new ArrayList<>();
        Set<String> assessedModules = new LinkedHashSet<>();

        // 7.1. CÂU HỎI #1: Luôn là câu hỏi Khởi động & Giới thiệu bản thân (WARM_UP)
        String warmUpContent = (blueprint != null && blueprint.getWarmUpContext() != null && !blueprint.getWarmUpContext().isBlank())
                ? blueprint.getWarmUpContext()
                : String.format(
                        "Xin chào bạn! Rất vui được đồng hành cùng bạn trong buổi phỏng vấn vị trí %s (%s). Bạn hãy giới thiệu ngắn gọn về bản thân, quá trình học tập/kinh nghiệm lập trình và mục tiêu nghề nghiệp của bạn nhé?",
                        request.getPosition(), request.getLevel()
                );

        GeneratedQuestionDto warmUpDto = GeneratedQuestionDto.builder()
                .orderIndex(1)
                .content(warmUpContent)
                .questionType("WARM_UP")
                .module("FUNDAMENTALS")
                .competency("Giao tiếp, phong thái và giới thiệu tổng quan bản thân")
                .category("Khởi động & Giới thiệu")
                .difficulty("CƠ BẢN")
                .expectedKeywords("Giới thiệu bản thân, học vấn, kỹ năng cốt lõi, kinh nghiệm dự án, mục tiêu nghề nghiệp")
                .sampleAnswer("Khung câu trả lời giới thiệu bản thân mẫu:\n" +
                        "Trình bày mạch lạc trong 2-3 phút: Tên, học vấn/chuyên ngành, các công nghệ và kỹ năng cốt lõi sở trường, 1-2 dự án tiêu biểu bạn đã trực tiếp xây dựng (nêu bật vai trò, giải pháp kỹ thuật và kết quả đạt được), cùng định hướng phát triển và mục tiêu cống hiến cho vị trí ứng tuyển.")
                .rubric("1đ: Chưa rõ ràng/quá ngắn; 2đ: Dưới trung bình; 3đ: Đủ thông tin cơ bản; 4đ: Tự tin, mạch lạc, nêu bật được dự án; 5đ: Xuất sắc, phong thái chuyên nghiệp, liên kết chặt chẽ với vị trí ứng tuyển")
                .estimatedDurationMinutes(2.5)
                .source("SYSTEM_WARMUP")
                .build();

        finalQuestions.add(warmUpDto);
        totalMinutes += 2.5;

        for (GeneratedQuestionDto q : chosenQuestions) {
            double qDur = (q.getEstimatedDurationMinutes() != null && q.getEstimatedDurationMinutes() > 0)
                    ? q.getEstimatedDurationMinutes() : 3.0;

            if (totalMinutes + qDur <= plan.getDurationMinutes() || finalQuestions.size() < 4) {
                totalMinutes += qDur;
                finalQuestions.add(q);
                if (q.getModule() != null) assessedModules.add(q.getModule());
            } else {
                plan.getUnassessedCompetencies().add(q.getModule() + ": " + q.getCompetency() + " - NOT_ASSESSED");
            }
        }

        if (finalQuestions.isEmpty() && aiEngine != null) {
            finalQuestions = aiEngine.generateInitialQuestions(
                    request.getPosition(),
                    request.getLevel(),
                    request.getTopic(),
                    cvSkills
            );
        }

        // Cập nhật trạng thái module và năng lực vào session
        session.setActiveModules(writeJsonString(new ArrayList<>(assessedModules)));
        session.setUnassessedCompetencies(writeJsonString(plan.getUnassessedCompetencies()));
        sessionRepository.save(session);

        List<InterviewQuestion> questions = new ArrayList<>();
        int defaultIdx = 1;
        for (GeneratedQuestionDto dto : finalQuestions) {
            String safeContent = dto.getContent() != null && !dto.getContent().isBlank()
                    ? dto.getContent()
                    : "Hãy chia sẻ về kinh nghiệm lập trình và kỹ năng thế mạnh của bạn.";
            String safeCategory = dto.getCategory() != null && dto.getCategory().length() > 90
                    ? dto.getCategory().substring(0, 90)
                    : dto.getCategory();
            int safeOrder = defaultIdx;

            InterviewQuestion q = InterviewQuestion.builder()
                    .session(session)
                    .content(safeContent)
                    .questionType(parseQuestionType(dto.getQuestionType()))
                    .module(dto.getModule() != null ? dto.getModule() : "FUNDAMENTALS")
                    .competency(dto.getCompetency())
                    .category(safeCategory)
                    .orderIndex(safeOrder)
                    .isFollowUp(false)
                    .expectedKeywords(dto.getExpectedKeywords())
                    .sampleAnswer(dto.getSampleAnswer())
                    .rubric(dto.getRubric())
                    .estimatedDurationMinutes(dto.getEstimatedDurationMinutes())
                    .build();

            if (q.getSampleAnswer() == null || q.getSampleAnswer().isBlank()) {
                q.setSampleAnswer(lookupSampleAnswer(q));
            }

            questions.add(q);
            defaultIdx++;
        }

        questions = questionRepository.saveAll(questions);

        // === PRE-FETCH: Lưu sẵn 5 câu hỏi dự phòng TRUNG BÌNH tương ứng với 5 câu cơ bản ===
        // Mục đích: khi ứng viên đạt >= 85đ, có thể swap ngay lập tức mà không cần DB query bổ sung
        if (questionBankService != null) {
            try {
                List<InterviewQuestion> techQuestions = questions.stream()
                        .filter(q -> q.getQuestionType() == QuestionType.TECHNICAL)
                        .collect(Collectors.toList());

                Set<String> allUsed = questions.stream()
                        .map(InterviewQuestion::getContent)
                        .collect(Collectors.toSet());

                List<InterviewQuestion> reserveQuestions = new ArrayList<>();
                for (InterviewQuestion techQ : techQuestions) {
                    String baseCategory = techQ.getCategory() != null
                            ? techQ.getCategory().replace(" (Trung bình)", "").replace(" (Cơ bản)", "").trim()
                            : "";
                    InterviewQuestionBank reserve = questionBankService.findReplacementQuestion(
                            request.getPosition(),
                            "TRUNG BÌNH",
                            baseCategory,
                            techQ.getExpectedKeywords(),
                            allUsed
                    );
                    if (reserve != null) {
                        allUsed.add(reserve.getQuestion()); // tránh trùng nhau giữa các reserve
                        InterviewQuestion reserveQ = InterviewQuestion.builder()
                                .session(session)
                                .content(reserve.getQuestion())
                                .questionType(QuestionType.TECHNICAL)
                                .category(baseCategory + " (Trung bình)")
                                .orderIndex(techQ.getOrderIndex()) // cùng orderIndex với câu cơ bản tương ứng
                                .isFollowUp(false)
                                .isReserve(true)          // đánh dấu là câu dự phòng
                                .parentQuestionId(techQ.getId()) // liên kết với câu cơ bản tương ứng
                                .expectedKeywords(reserve.getTags() != null ? reserve.getTags() : reserve.getCategory())
                                .sampleAnswer(reserve.getAnswerDetail())
                                .build();
                        reserveQuestions.add(reserveQ);
                        log.info(">>> [InterviewService] Pre-fetch câu Trung bình dự phòng cho order#{}: {}",
                                techQ.getOrderIndex(), reserve.getQuestion());
                    }
                }

                if (!reserveQuestions.isEmpty()) {
                    questionRepository.saveAll(reserveQuestions);
                    log.info(">>> [InterviewService] Đã lưu {} câu dự phòng Trung bình cho session {}",
                            reserveQuestions.size(), session.getId());
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] Pre-fetch câu Trung bình không thành công (không ảnh hưởng phỏng vấn): {}", e.getMessage());
            }
        }
        // === Kết thúc Pre-fetch ===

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
                try {
                    streamingService.streamTypewriter(session.getId(), "QUESTION_READY", firstQ.getContent());
                } catch (Exception streamEx) {
                    log.debug(">>> Lỗi stream typewriter câu đầu: {}", streamEx.getMessage());
                }
            } catch (Exception sseEx) {
                log.warn(">>> [Interview] Gửi sự kiện SSE QUESTION_READY ban đầu không thành công: {}", sseEx.getMessage());
            }
        }

        // === PRE-WARM TTS REDIS: Nạp sẵn giọng đọc vào Redis cho các câu hỏi của phiên phỏng vấn ===
        if (textToSpeechService != null && !questions.isEmpty()) {
            List<String> questionContents = questions.stream()
                    .map(InterviewQuestion::getContent)
                    .filter(c -> c != null && !c.isBlank())
                    .toList();
            CompletableFuture.runAsync(() -> {
                for (String qText : questionContents) {
                    try {
                        textToSpeechService.synthesizeSpeech(qText, null, null, null);
                    } catch (Exception ex) {
                        log.debug(">>> [TTS Pre-warm] Error caching question: {}", ex.getMessage());
                    }
                }
            });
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

        // 2. Tra cứu Đáp án chuẩn (Ground Truth - answer_detail & code_examples) từ Ngân hàng câu hỏi
        String groundTruthDetail = null;
        String groundTruthCode = null;

        if (questionBankRepository != null) {
            try {
                String qContent = question.getContent() != null ? question.getContent().trim() : "";
                String category = question.getCategory() != null
                        ? question.getCategory().replace(" (Trung bình)", "").replace(" (Cơ bản)", "").trim()
                        : "";

                // 2.1 Ưu tiên 1: So khớp chính xác qua DB query (không load toàn bộ bảng)
                Optional<InterviewQuestionBank> exactMatch = questionBankRepository.findFirstByQuestionTrimmed(qContent);

                if (exactMatch.isPresent() && exactMatch.get().getAnswerDetail() != null && !exactMatch.get().getAnswerDetail().isBlank()) {
                    groundTruthDetail = exactMatch.get().getAnswerDetail();
                    groundTruthCode = exactMatch.get().getCodeExamples();
                } else {
                    // 2.2 Ưu tiên 2: Tìm kiếm theo danh mục (đã có index theo category)
                    List<InterviewQuestionBank> matchedBank = category.isBlank()
                            ? List.of()
                            : questionBankRepository.findByCategoryIgnoreCase(category);

                    String qLower = qContent.toLowerCase();
                    for (InterviewQuestionBank b : matchedBank) {
                        String bQ = b.getQuestion() != null ? b.getQuestion().toLowerCase().trim() : "";
                        if (!bQ.isEmpty() && (qLower.contains(bQ) || bQ.contains(qLower)
                                || (qLower.length() >= 15 && bQ.length() >= 15
                                && (qLower.contains(bQ.substring(0, Math.min(25, bQ.length())))
                                || bQ.contains(qLower.substring(0, Math.min(25, qLower.length()))))))) {
                            groundTruthDetail = b.getAnswerDetail();
                            groundTruthCode = b.getCodeExamples();
                            break;
                        }
                    }
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] Lỗi tra cứu Ground Truth từ Question Bank: {}", e.getMessage());
            }
        }

        // Phát sự kiện SSE thông báo AI đang phân tích và đối soát câu trả lời
        streamingService.sendEvent(sessionId, "EVALUATING_ANSWER", Map.of(
                "questionId", question.getId().toString(),
                "status", "ANALYZING",
                "message", "AI Devie đang lắng nghe & phân tích câu trả lời với Barem Ground Truth..."
        ));

        // Chấm điểm tức thì & phát hiện Dynamic Follow-up có đối chiếu Đáp án chuẩn
        AnswerEvaluationResult evaluation = aiEngine.evaluateAnswer(
                session.getPosition(),
                session.getLevel(),
                question.getContent(),
                request.getAnswerText(),
                Boolean.TRUE.equals(question.getIsFollowUp()),
                question.getExpectedKeywords(),
                groundTruthDetail,
                groundTruthCode
        );

        // Lấy câu trả lời mẫu chuẩn xác từ database (cột answer_detail và code_examples của interview_question_bank)
        String optimalAnswer = null;
        if (groundTruthDetail != null && !groundTruthDetail.isBlank()) {
            StringBuilder sb = new StringBuilder(groundTruthDetail.trim());
            if (groundTruthCode != null && !groundTruthCode.isBlank() && !groundTruthCode.equals("[]")) {
                try {
                    com.fasterxml.jackson.databind.JsonNode codeNode = objectMapper.readTree(groundTruthCode);
                    if (codeNode.isArray() && codeNode.size() > 0) {
                        for (com.fasterxml.jackson.databind.JsonNode cn : codeNode) {
                            String lang = cn.path("language").asText("code");
                            String codeSnippet = cn.path("code").asText("");
                            if (!codeSnippet.isBlank()) {
                                sb.append("\n\n*Ví dụ mã nguồn minh họa (").append(lang).append("):*\n```")
                                  .append(lang.toLowerCase()).append("\n").append(codeSnippet.trim()).append("\n```");
                            }
                        }
                    }
                } catch (Exception parseEx) {
                    sb.append("\n\n*Ví dụ mã nguồn:*\n").append(groundTruthCode);
                }
            }
            optimalAnswer = sb.toString();
        } else if (evaluation != null && evaluation.getSuggestedAnswer() != null && !evaluation.getSuggestedAnswer().isBlank()) {
            optimalAnswer = evaluation.getSuggestedAnswer();
        } else {
            optimalAnswer = "Nên phân tích rõ nguyên lý hoạt động, cấu trúc xử lý thực tế và các trường hợp ngoại lệ liên quan.";
        }

        answer.setScore(evaluation.getScore());
        answer.setFeedback(evaluation.getFeedback());
        answer.setSuggestedAnswer(optimalAnswer);
        answer.setPolishedAnswer(evaluation.getPolishedAnswer());
        answer.setKeyImprovements(evaluation.getKeyImprovements());
        answer = answerRepository.save(answer);

        // 3. Xử lý nâng cấp độ khó câu hỏi kỹ thuật (Cơ bản -> Trung bình) khi trả lời điểm cao
        // Luôn hỏi đúng 5 câu về tech, không chèn thêm câu hỏi phụ làm nở số lượng câu hỏi
        if (question.getQuestionType() == QuestionType.TECHNICAL && evaluation.getScore() != null) {
            float ansScore = evaluation.getScore();
            List<InterviewQuestion> allQuestions = questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId);

            // Tìm câu hỏi kỹ thuật chưa trả lời tiếp theo trong phiên
            InterviewQuestion nextTechQuestion = allQuestions.stream()
                    .filter(q -> q.getQuestionType() == QuestionType.TECHNICAL)
                    .filter(q -> q.getOrderIndex() > question.getOrderIndex())
                    .filter(q -> answerRepository.findByQuestionId(q.getId()).isEmpty())
                    .findFirst()
                    .orElse(null);

            if (nextTechQuestion != null) {
                Set<String> usedQuestions = allQuestions.stream()
                        .map(InterviewQuestion::getContent)
                        .collect(Collectors.toSet());

                if (ansScore >= 85.0f) {
                    // Nếu trả lời điểm cao (>= 85đ): Lấy câu dự phòng TRUNG BÌNH đã pre-fetch sẵn
                    String baseCategory = nextTechQuestion.getCategory() != null
                            ? nextTechQuestion.getCategory().replace(" (Trung bình)", "").replace(" (Cơ bản)", "").trim()
                            : "";

                    // Tìm trong pool reserve đã lưu sẵn (pre-fetched) — không cần DB query mới
                    List<InterviewQuestion> reservePool = questionRepository.findReserveBySessionIdAndCategory(sessionId, baseCategory);
                    InterviewQuestion reserveQ = reservePool.stream()
                            .filter(r -> r.getOrderIndex().equals(nextTechQuestion.getOrderIndex())
                                    || Objects.equals(r.getParentQuestionId(), nextTechQuestion.getId()))
                            .findFirst()
                            .orElse(reservePool.isEmpty() ? null : reservePool.get(0));

                    if (reserveQ != null) {
                        // Swap: copy nội dung từ câu reserve vào câu chính
                        log.info(">>> [InterviewService] Swap (pre-fetched) câu #{} lên TRUNG BÌNH: {}",
                                nextTechQuestion.getOrderIndex(), reserveQ.getContent());
                        nextTechQuestion.setContent(reserveQ.getContent());
                        nextTechQuestion.setCategory(reserveQ.getCategory());
                        nextTechQuestion.setSampleAnswer(reserveQ.getSampleAnswer());
                        nextTechQuestion.setExpectedKeywords(reserveQ.getExpectedKeywords());
                        questionRepository.save(nextTechQuestion);
                        // Xóa câu reserve đã dùng (tránh dùng lại)
                        questionRepository.delete(reserveQ);

                        streamingService.sendEvent(sessionId, "QUESTION_ADAPTED", Map.of(
                                "questionId", nextTechQuestion.getId().toString(),
                                "orderIndex", nextTechQuestion.getOrderIndex(),
                                "newContent", nextTechQuestion.getContent(),
                                "level", "TRUNG BÌNH",
                                "message", "Ứng viên trả lời xuất sắc (>=85đ). Câu hỏi tiếp theo được nâng lên độ khó Trung bình."
                        ));
                    } else {
                        // Fallback: reserve pool rỗng, tìm on-demand từ Question Bank
                        InterviewQuestionBank replacement = questionBankService != null
                                ? questionBankService.findReplacementQuestion(
                                        session.getPosition(), "TRUNG BÌNH",
                                        baseCategory, nextTechQuestion.getExpectedKeywords(), usedQuestions)
                                : null;

                        if (replacement != null) {
                            log.info(">>> [InterviewService] Fallback on-demand: Nâng cấp câu #{} lên TRUNG BÌNH: {}",
                                    nextTechQuestion.getOrderIndex(), replacement.getQuestion());
                            nextTechQuestion.setContent(replacement.getQuestion());
                            nextTechQuestion.setCategory(replacement.getCategory() + " (Trung bình)");
                            nextTechQuestion.setSampleAnswer(replacement.getAnswerDetail());
                            nextTechQuestion.setExpectedKeywords(replacement.getTags() != null ? replacement.getTags() : replacement.getCategory());
                            questionRepository.save(nextTechQuestion);

                            streamingService.sendEvent(sessionId, "QUESTION_ADAPTED", Map.of(
                                    "questionId", nextTechQuestion.getId().toString(),
                                    "orderIndex", nextTechQuestion.getOrderIndex(),
                                    "newContent", nextTechQuestion.getContent(),
                                    "level", "TRUNG BÌNH",
                                    "message", "Ứng viên trả lời xuất sắc (>=85đ). Câu hỏi tiếp theo được nâng lên độ khó Trung bình."
                            ));
                        } else if (evaluation.getFollowUpQuestion() != null && !evaluation.getFollowUpQuestion().isBlank()) {
                            // Final fallback: dùng câu nâng cao từ AI
                            log.info(">>> [InterviewService] AI fallback: Thay câu #{} bằng câu AI: {}",
                                    nextTechQuestion.getOrderIndex(), evaluation.getFollowUpQuestion());
                            nextTechQuestion.setContent(evaluation.getFollowUpQuestion());
                            nextTechQuestion.setCategory(question.getCategory() + " (Trung bình)");
                            nextTechQuestion.setExpectedKeywords("Nguyên lý hoạt động, tối ưu hiệu năng, kiến trúc nâng cao");
                            questionRepository.save(nextTechQuestion);

                            streamingService.sendEvent(sessionId, "QUESTION_ADAPTED", Map.of(
                                    "questionId", nextTechQuestion.getId().toString(),
                                    "orderIndex", nextTechQuestion.getOrderIndex(),
                                    "newContent", nextTechQuestion.getContent(),
                                    "level", "TRUNG BÌNH",
                                    "message", "Ứng viên trả lời xuất sắc (>=85đ). Câu hỏi tiếp theo được nâng lên độ khó Trung bình."
                            ));
                        }
                    }
                } else if (ansScore < 70.0f) {
                    // Nếu trả lời dưới 70đ và câu tiếp theo đang gắn mác nâng cao/trung bình, đưa về lại câu Cơ bản
                    if (nextTechQuestion.getCategory() != null && (nextTechQuestion.getCategory().contains("Trung bình") || nextTechQuestion.getCategory().contains("Nâng cao"))) {
                        InterviewQuestionBank basicReplacement = null;
                        if (questionBankService != null) {
                            basicReplacement = questionBankService.findReplacementQuestion(
                                    session.getPosition(),
                                    "CƠ BẢN",
                                    nextTechQuestion.getCategory(),
                                    nextTechQuestion.getExpectedKeywords(),
                                    usedQuestions
                            );
                        }
                        if (basicReplacement != null) {
                            log.info(">>> [InterviewService] Hạ câu hỏi {} về mức CƠ BẢN: {}",
                                    nextTechQuestion.getOrderIndex(), basicReplacement.getQuestion());
                            nextTechQuestion.setContent(basicReplacement.getQuestion());
                            nextTechQuestion.setCategory(basicReplacement.getCategory() + " (Cơ bản)");
                            nextTechQuestion.setSampleAnswer(basicReplacement.getAnswerDetail());
                            nextTechQuestion.setExpectedKeywords(basicReplacement.getTags() != null ? basicReplacement.getTags() : basicReplacement.getCategory());
                            questionRepository.save(nextTechQuestion);
                        }
                    }
                }
            }
        }

        // 4. Cập nhật máy trạng thái FSM và kiểm tra tiến trình 5 giai đoạn phỏng vấn
        int updatedIndex = session.getCurrentQuestionIndex() + 1;
        session.setCurrentQuestionIndex(updatedIndex);

        List<InterviewQuestion> currentQuestions = questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId);
        if (session.getQuestions() != null) {
            session.getQuestions().clear();
            session.getQuestions().addAll(currentQuestions);
        }

        // Tìm câu hỏi chưa trả lời tiếp theo trong phiên
        InterviewQuestion nextUnansweredQuestion = currentQuestions.stream()
                .filter(q -> answerRepository.findByQuestionId(q.getId()).isEmpty())
                .findFirst()
                .orElse(null);

        boolean allQuestionsAnswered = (nextUnansweredQuestion == null);

        InterviewStage nextStage;
        if (allQuestionsAnswered) {
            nextStage = InterviewStage.COMPLETED;
            session.setCurrentStage(InterviewStage.COMPLETED);
            session.setStatus(InterviewStatus.COMPLETED);
            session.setEndedAt(Instant.now());
        } else if (nextUnansweredQuestion != null) {
            // Rẽ nhánh trực tiếp theo loại câu hỏi tiếp theo: WARM_UP, TECHNICAL_CORE, FOLLOW_UP_DEEP_DIVE, SYSTEM_SCENARIO, BEHAVIORAL_STAR
            nextStage = stateMachine.determineStageByQuestionType(nextUnansweredQuestion.getQuestionType());
            session.setCurrentStage(nextStage);
        } else {
            nextStage = stateMachine.determineNextStage(
                    session.getCurrentStage(),
                    updatedIndex,
                    currentQuestions.size(),
                    false
            );
            session.setCurrentStage(nextStage);
            if (stateMachine.isSessionCompleted(nextStage)) {
                session.setStatus(InterviewStatus.COMPLETED);
                session.setEndedAt(Instant.now());
            }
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
        if (!allQuestionsAnswered && updatedIndex < currentQuestions.size()) {
            InterviewQuestion nextQ = currentQuestions.get(updatedIndex);
            streamingService.sendEvent(sessionId, "QUESTION_READY", Map.of(
                    "questionId", nextQ.getId().toString(),
                    "orderIndex", nextQ.getOrderIndex(),
                    "content", nextQ.getContent(),
                    "type", nextQ.getQuestionType().name(),
                    "category", nextQ.getCategory() != null ? nextQ.getCategory() : "Chuyên môn"
            ));
            try {
                streamingService.streamTypewriter(sessionId, "QUESTION_READY", nextQ.getContent());
            } catch (Exception streamEx) {
                log.debug(">>> Lỗi stream typewriter câu tiếp theo: {}", streamEx.getMessage());
            }
        } else if (allQuestionsAnswered) {
            // Khi hỏi xong hết câu hỏi: Tự động hoàn tất và phát tín hiệu chuyển trang báo cáo
            streamingService.sendEvent(sessionId, "SESSION_FINISHED", Map.of(
                    "sessionId", sessionId.toString(),
                    "message", "Bạn đã hoàn thành tất cả các câu hỏi phỏng vấn! Đang chuyển đến trang báo cáo tổng kết..."
            ));
            streamingService.sendEvent(sessionId, "INTERVIEW_COMPLETED", Map.of(
                    "sessionId", sessionId.toString(),
                    "message", "Phiên phỏng vấn đã hoàn tất thành công!"
            ));
        }

        return mapToAnswerResponse(answer, question);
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

        // Tập hợp toàn bộ lịch sử câu hỏi & câu trả lời (chỉ tính các câu chính thức, không tính câu dự phòng reserve)
        List<InterviewQuestion> questions = questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(sessionId);
        List<InterviewLogEntry> logs = new ArrayList<>();

        for (InterviewQuestion q : questions) {
            Optional<InterviewAnswer> ansOpt = answerRepository.findByQuestionId(q.getId());
            logs.add(InterviewLogEntry.builder()
                    .questionIndex(q.getOrderIndex())
                    .questionText(q.getContent())
                    .questionType(q.getQuestionType() != null ? q.getQuestionType().name() : "")
                    .module(q.getModule() != null ? q.getModule() : "")
                    .isFollowUp(q.getIsFollowUp())
                    .answerText(ansOpt.map(InterviewAnswer::getTranscriptText).orElse("Chưa trả lời"))
                    .score(ansOpt.map(InterviewAnswer::getScore).orElse(0.0f))
                    .feedback(ansOpt.map(InterviewAnswer::getFeedback).orElse(""))
                    .durationSeconds(ansOpt.map(InterviewAnswer::getDurationSeconds).orElse(0))
                    .build());
        }

        // Tích hợp điểm chấm CV ATS vào phiên phỏng vấn (gửi trực tiếp sang module CV để chấm)
        Float cvScore = null;
        String cvMatchDetails = null;
        if (session.getCvId() != null) {
            Optional<CvAnalysis> cvAnalysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(session.getCvId());

            // Nếu CV chưa từng được chấm qua module CV hoặc chưa có kết quả phân tích theo JD
            if (cvAnalysisOpt.isEmpty() || (cvAnalysisOpt.get().getJobDescription() == null && session.getTopic() != null)) {
                try {
                    log.info(">>> [Interview] Gửi CV ID {} sang module CV để chấm điểm ATS...", session.getCvId());
                    CvAnalysisResponse cvResponse = resumeService.evaluateResume(
                            candidateId,
                            session.getCvId(),
                            EvaluateCvRequest.builder()
                                    .targetPosition(session.getPosition() != null ? session.getPosition() : "Software Engineer")
                                    .targetLevel(session.getLevel() != null ? session.getLevel() : "FRESHER")
                                    .jobDescriptionText(session.getTopic())
                                    .build()
                    );
                    if (cvResponse != null && cvResponse.getId() != null) {
                        cvAnalysisOpt = cvAnalysisRepository.findById(cvResponse.getId());
                    }
                } catch (Exception ex) {
                    log.warn(">>> [Interview] Tự động chấm điểm CV qua module CV gặp lỗi: {}", ex.getMessage());
                }
            }

            if (cvAnalysisOpt.isPresent()) {
                CvAnalysis cvAnalysis = cvAnalysisOpt.get();
                cvScore = cvAnalysis.getScore();
                String skillsStr = cvAnalysis.getSkillsScore() != null 
                        ? String.format("%.0f", cvAnalysis.getSkillsScore()) 
                        : "N/A";
                cvMatchDetails = String.format("Điểm ATS: %.0f | Format: %.0f | Kỹ năng: %s | Kinh nghiệm: %.0f",
                        cvAnalysis.getScore() != null ? cvAnalysis.getScore() : 0.0f,
                        cvAnalysis.getFormatScore() != null ? cvAnalysis.getFormatScore() : 0.0f,
                        skillsStr,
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

        float techScore = reportResult.getTechnicalScore() != null ? reportResult.getTechnicalScore() : 0.0f;
        float probScore = reportResult.getProblemSolvingScore() != null ? reportResult.getProblemSolvingScore() : 0.0f;
        float commScore = reportResult.getCommunicationScore() != null ? reportResult.getCommunicationScore() : 0.0f;

        // Đếm số câu hỏi thực sự đã được ứng viên trả lời
        long actualAnsweredCount = logs.stream()
                .filter(l -> l.getAnswerText() != null
                        && !l.getAnswerText().isBlank()
                        && !l.getAnswerText().equalsIgnoreCase("Chưa trả lời")
                        && !l.getAnswerText().equalsIgnoreCase("Chưa nhận được câu trả lời từ ứng viên."))
                .count();

        // Tính điểm tổng thể có trọng số tích hợp đầy đủ các trụ cột năng lực trong buổi phỏng vấn (100% năng lực phỏng vấn)
        // Lưu ý: CV được sử dụng làm bối cảnh tham chiếu / sinh câu hỏi cá nhân hóa, không cộng gộp làm sai lệch điểm thể hiện trực tiếp.
        float finalOverallScore;
        if (actualAnsweredCount == 0) {
            finalOverallScore = 0.0f;
            techScore = 0.0f;
            probScore = 0.0f;
            commScore = 0.0f;
        } else if (isTextChat) {
            // Chế độ Chat: Chuyên môn (50%), Giải quyết vấn đề (30%), Giao tiếp & Lập luận STAR (20%)
            finalOverallScore = techScore * 0.50f + probScore * 0.30f + commScore * 0.20f;
            finalOverallScore = Math.round(finalOverallScore * 10.0f) / 10.0f;
        } else {
            // Chế độ Video: Chuyên môn (45%), Giải quyết vấn đề (25%), Giao tiếp & Lập luận STAR (15%), Focus (7.5%), Attire (7.5%)
            finalOverallScore = techScore * 0.45f + probScore * 0.25f + commScore * 0.15f + (focusScore * 0.075f) + (attireScore * 0.075f);
            finalOverallScore = Math.round(finalOverallScore * 10.0f) / 10.0f;
        }

        String finalRecommendation;
        if (actualAnsweredCount == 0 || techScore < 35.0f || finalOverallScore < 45.0f) {
            finalRecommendation = "NO_HIRE";
        } else if (finalOverallScore < 65.0f) {
            finalRecommendation = "TRAIN_MORE";
        } else if (finalOverallScore < 80.0f) {
            finalRecommendation = "HIRE";
        } else {
            finalRecommendation = "STRONG_HIRE";
        }

        report.setOverallScore(finalOverallScore);
        report.setTechnicalScore(techScore);
        report.setProblemSolvingScore(probScore);
        report.setCommunicationScore(commScore);
        report.setConfidenceScore(reportResult.getConfidenceScore());
        report.setFocusScore(focusScore);
        report.setAttireScore(attireScore);
        report.setCvScore(cvScore);
        report.setCvMatchDetails(cvMatchDetails);
        report.setRecommendation(parseRecommendation(finalRecommendation));
        report.setOverallSummary(reportResult.getOverallSummary());
        report.setStrengths(writeJsonString(reportResult.getStrengths()));
        report.setWeaknesses(writeJsonString(reportResult.getWeaknesses()));
        report.setStarBreakdown(writeJsonString(reportResult.getStarBreakdown()));
        report.setActionPlan(writeJsonString(reportResult.getActionPlan()));
        report.setTechnicalDetails(writeJsonString(reportResult.getTechnicalDetails()));
        report.setTechnicalTip(reportResult.getTechnicalTip());
        report.setProblemSolvingDetails(writeJsonString(reportResult.getProblemSolvingDetails()));
        report.setProblemSolvingTip(reportResult.getProblemSolvingTip());
        report.setCommunicationDetails(writeJsonString(reportResult.getCommunicationDetails()));
        report.setCommunicationTip(reportResult.getCommunicationTip());
        report.setFocusDetails(writeJsonString(reportResult.getFocusDetails()));
        report.setFocusTip(reportResult.getFocusTip());
        report.setAttireDetails(writeJsonString(reportResult.getAttireDetails()));
        report.setAttireTip(reportResult.getAttireTip());

        List<RecommendedResourceDto> recommendedResources = buildRecommendedResources(session, reportResult.getWeaknesses());
        report.setRecommendedResources(writeJsonString(recommendedResources));
        report.setUnassessedCompetencies(session.getUnassessedCompetencies());

        report = reportRepository.save(report);

        // Đóng luồng kết nối SSE
        streamingService.completeStream(sessionId);

        return mapToReportResponse(report);
    }

    @Override
    @Transactional
    public InterviewReportResponse getInterviewReport(UUID candidateId, UUID sessionId) {
        sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND, "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        InterviewReport report = reportRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Chưa có báo cáo đánh giá cho phiên phỏng vấn ID: " + sessionId));

        // Tự động kiểm tra và đồng bộ kết quả chấm từ module CV nếu phiên có đính kèm CV
        if (report.getSession() != null && report.getSession().getCvId() != null) {
            UUID cvId = report.getSession().getCvId();
            Optional<CvAnalysis> analysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId);
            if (analysisOpt.isEmpty()) {
                try {
                    log.info(">>> [Interview] Bổ sung chấm điểm CV ID {} qua module CV...", cvId);
                    CvAnalysisResponse cvRes = resumeService.evaluateResume(
                            candidateId,
                            cvId,
                            EvaluateCvRequest.builder()
                                    .targetPosition(report.getSession().getPosition() != null ? report.getSession().getPosition() : "Software Engineer")
                                    .targetLevel(report.getSession().getLevel() != null ? report.getSession().getLevel() : "FRESHER")
                                    .jobDescriptionText(report.getSession().getTopic())
                                    .build()
                    );
                    if (cvRes != null) {
                        analysisOpt = cvAnalysisRepository.findById(cvRes.getId());
                    }
                } catch (Exception e) {
                    log.warn(">>> [Interview] Lỗi tự động đánh giá CV trong getInterviewReport: {}", e.getMessage());
                }
            }

            if (analysisOpt.isPresent()) {
                CvAnalysis a = analysisOpt.get();
                boolean needUpdate = false;
                if (report.getCvScore() == null || report.getCvScore() == 80.0f) {
                    report.setCvScore(a.getScore());
                    needUpdate = true;
                }
                String skillsStr = a.getSkillsScore() != null ? String.format("%.0f", a.getSkillsScore()) : "N/A";
                String matchDetails = String.format("Điểm ATS: %.0f | Format: %.0f | Kỹ năng: %s | Kinh nghiệm: %.0f",
                        a.getScore() != null ? a.getScore() : 0.0f,
                        a.getFormatScore() != null ? a.getFormatScore() : 0.0f,
                        skillsStr,
                        a.getExperienceScore() != null ? a.getExperienceScore() : 0.0f);
                if (report.getCvMatchDetails() == null || report.getCvMatchDetails().contains("Kỹ năng: 0")) {
                    report.setCvMatchDetails(matchDetails);
                    needUpdate = true;
                }
                if (needUpdate) {
                    report = reportRepository.save(report);
                }
            }
        }

        return mapToReportResponse(report);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewSessionResponse> getCandidateInterviewHistory(UUID candidateId) {
        List<InterviewSession> sessions = sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
        if (sessions.isEmpty()) {
            return Collections.emptyList();
        }

        List<UUID> sessionIds = sessions.stream().map(InterviewSession::getId).toList();

        // 1. Batch query: Lấy điểm overallScore từ interview_reports trong 1 câu SQL gom
        Map<UUID, Float> scoreMap = new HashMap<>();
        try {
            scoreMap = reportRepository.findBySessionIdIn(sessionIds).stream()
                    .filter(r -> r.getSession() != null && r.getOverallScore() != null)
                    .collect(Collectors.toMap(
                            r -> r.getSession().getId(),
                            InterviewReport::getOverallScore,
                            (existing, replacement) -> existing
                    ));
        } catch (Exception e) {
            log.warn(">>> [Interview] Lỗi khi lấy điểm tổng thể lịch sử phỏng vấn: {}", e.getMessage());
        }

        // 2. Batch query: Đếm số câu hỏi của từng phiên trong 1 câu SQL gom
        Map<UUID, Integer> questionCountMap = new HashMap<>();
        try {
            List<Object[]> counts = questionRepository.countQuestionsBySessionIds(sessionIds);
            for (Object[] row : counts) {
                if (row != null && row.length >= 2 && row[0] instanceof UUID sId && row[1] instanceof Number cnt) {
                    questionCountMap.put(sId, cnt.intValue());
                }
            }
        } catch (Exception e) {
            log.warn(">>> [Interview] Lỗi khi đếm câu hỏi lịch sử phỏng vấn: {}", e.getMessage());
        }

        // 3. Map nhanh các phiên phỏng vấn với độ trễ 0ms (không kéo chi tiết câu hỏi/câu trả lời)
        Map<UUID, Float> finalScoreMap = scoreMap;
        return sessions.stream().map(s -> {
            int total = questionCountMap.getOrDefault(s.getId(), 0);
            int progress = stateMachine.calculateProgressPercentage(s.getCurrentStage(), s.getCurrentQuestionIndex(), total);
            String stageTitle = stateMachine.getStageTitle(s.getCurrentStage());
            Float overallScore = finalScoreMap.get(s.getId());

            return InterviewSessionResponse.builder()
                    .id(s.getId())
                    .candidateId(s.getCandidateId())
                    .cvId(s.getCvId())
                    .mode(s.getMode())
                    .type(s.getType())
                    .status(s.getStatus())
                    .position(s.getPosition())
                    .level(s.getLevel())
                    .topic(s.getTopic())
                    .currentStage(s.getCurrentStage())
                    .currentStageTitle(stageTitle)
                    .currentQuestionIndex(s.getCurrentQuestionIndex())
                    .totalQuestions(total)
                    .progressPercentage(progress)
                    .overallScore(overallScore)
                    .startedAt(s.getStartedAt())
                    .endedAt(s.getEndedAt())
                    .createdAt(s.getCreatedAt())
                    .questions(Collections.emptyList())
                    .build();
        }).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public com.devready.interview.dto.response.InterviewProgressionResponse getProgressionAnalytics(UUID candidateId, String position) {
        List<InterviewSession> allSessions = sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
        String filterPos = (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position.trim()))
                ? position.trim() : null;

        if (allSessions.isEmpty()) {
            return com.devready.interview.dto.response.InterviewProgressionResponse.builder()
                    .selectedPosition(filterPos != null ? filterPos : "ALL")
                    .availablePositions(Collections.emptyList())
                    .totalSessions(0)
                    .timeline(Collections.emptyList())
                    .resolvedWeaknesses(Collections.emptyList())
                    .persistentStrengths(Collections.emptyList())
                    .build();
        }

        // 1. Tìm tất cả các vị trí ứng viên đã từng phỏng vấn (distinct)
        List<String> availablePositions = allSessions.stream()
                .map(InterviewSession::getPosition)
                .filter(p -> p != null && !p.isBlank())
                .distinct()
                .sorted()
                .toList();

        // 2. Lấy tất cả báo cáo của candidate
        List<UUID> sessionIds = allSessions.stream().map(InterviewSession::getId).toList();
        Map<UUID, InterviewReport> reportMap = Collections.emptyMap();
        try {
            reportMap = reportRepository.findBySessionIdIn(sessionIds).stream()
                    .filter(r -> r.getSession() != null)
                    .collect(Collectors.toMap(
                            r -> r.getSession().getId(),
                            r -> r,
                            (existing, replacement) -> existing
                    ));
        } catch (Exception e) {
            log.warn(">>> [Interview] Lỗi query report cho progression analytics: {}", e.getMessage());
        }

        // 3. Sắp xếp theo thứ tự thời gian tăng dần (từ phiên đầu tiên đến phiên mới nhất)
        Map<UUID, InterviewReport> finalReportMap = reportMap;
        List<InterviewSession> matchedSessions = allSessions.stream()
                .filter(s -> s.getStatus() == InterviewStatus.COMPLETED || finalReportMap.containsKey(s.getId()))
                .filter(s -> filterPos == null || (s.getPosition() != null && s.getPosition().equalsIgnoreCase(filterPos)))
                .sorted(Comparator.comparing(InterviewSession::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();

        if (matchedSessions.isEmpty()) {
            return com.devready.interview.dto.response.InterviewProgressionResponse.builder()
                    .selectedPosition(filterPos != null ? filterPos : "ALL")
                    .availablePositions(availablePositions)
                    .totalSessions(0)
                    .timeline(Collections.emptyList())
                    .resolvedWeaknesses(Collections.emptyList())
                    .persistentStrengths(Collections.emptyList())
                    .build();
        }

        List<com.devready.interview.dto.response.InterviewProgressionResponse.SessionTimelinePoint> timeline = new ArrayList<>();
        double totalOverall = 0.0;
        double highest = 0.0;
        int hireCount = 0;
        int validReportCount = 0;

        List<InterviewReport> reportsChronological = new ArrayList<>();

        for (int i = 0; i < matchedSessions.size(); i++) {
            InterviewSession s = matchedSessions.get(i);
            InterviewReport r = finalReportMap.get(s.getId());

            Float overall = r != null ? r.getOverallScore() : null;
            Float tech = r != null ? r.getTechnicalScore() : null;
            Float problem = r != null ? r.getProblemSolvingScore() : null;
            Float comm = r != null ? r.getCommunicationScore() : null;
            Float conf = r != null ? r.getConfidenceScore() : null;
            String rec = r != null && r.getRecommendation() != null ? r.getRecommendation().name() : "HIRE";

            if (overall != null) {
                totalOverall += overall;
                if (overall > highest) highest = overall;
                validReportCount++;
                reportsChronological.add(r);
                if (r.getRecommendation() == HireRecommendation.HIRE || r.getRecommendation() == HireRecommendation.STRONG_HIRE) {
                    hireCount++;
                }
            }

            timeline.add(com.devready.interview.dto.response.InterviewProgressionResponse.SessionTimelinePoint.builder()
                    .sessionId(s.getId())
                    .sessionIndex(i + 1)
                    .position(s.getPosition())
                    .level(s.getLevel())
                    .mode(s.getMode() != null ? s.getMode().name() : "VIDEO_CALL")
                    .date(s.getCreatedAt() != null ? s.getCreatedAt() : Instant.now())
                    .overallScore(overall)
                    .technicalScore(tech)
                    .problemSolvingScore(problem)
                    .communicationScore(comm)
                    .confidenceScore(conf)
                    .recommendation(rec)
                    .build());
        }

        Double avgScore = validReportCount > 0 ? Math.round((totalOverall / validReportCount) * 10.0) / 10.0 : 0.0;
        Double highestScore = Math.round(highest * 10.0) / 10.0;

        Double firstScore = null;
        Double latestScore = null;
        Double growthPercentage = 0.0;

        if (!reportsChronological.isEmpty()) {
            firstScore = (double) Math.round(reportsChronological.get(0).getOverallScore() * 10.0) / 10.0;
            latestScore = (double) Math.round(reportsChronological.get(reportsChronological.size() - 1).getOverallScore() * 10.0) / 10.0;
            if (firstScore > 0) {
                double diff = latestScore - firstScore;
                growthPercentage = Math.round((diff / firstScore * 100.0) * 10.0) / 10.0;
            }
        }

        Double hireRate = validReportCount > 0 ? Math.round(((double) hireCount / validReportCount * 100.0) * 10.0) / 10.0 : 0.0;

        // Radar: Session đầu tiên vs Session gần nhất
        Map<String, Double> radarFirst = new LinkedHashMap<>();
        Map<String, Double> radarLatest = new LinkedHashMap<>();

        if (!reportsChronological.isEmpty()) {
            InterviewReport fRep = reportsChronological.get(0);
            radarFirst.put("technical", fRep.getTechnicalScore() != null ? (double) fRep.getTechnicalScore() : 6.0);
            radarFirst.put("problemSolving", fRep.getProblemSolvingScore() != null ? (double) fRep.getProblemSolvingScore() : 6.0);
            radarFirst.put("communication", fRep.getCommunicationScore() != null ? (double) fRep.getCommunicationScore() : 6.0);
            radarFirst.put("confidence", fRep.getConfidenceScore() != null ? (double) fRep.getConfidenceScore() : 6.0);
            radarFirst.put("focus", fRep.getFocusScore() != null ? (double) fRep.getFocusScore() / 10.0 : 8.0);

            InterviewReport lRep = reportsChronological.get(reportsChronological.size() - 1);
            radarLatest.put("technical", lRep.getTechnicalScore() != null ? (double) lRep.getTechnicalScore() : 7.5);
            radarLatest.put("problemSolving", lRep.getProblemSolvingScore() != null ? (double) lRep.getProblemSolvingScore() : 7.5);
            radarLatest.put("communication", lRep.getCommunicationScore() != null ? (double) lRep.getCommunicationScore() : 7.5);
            radarLatest.put("confidence", lRep.getConfidenceScore() != null ? (double) lRep.getConfidenceScore() : 7.5);
            radarLatest.put("focus", lRep.getFocusScore() != null ? (double) lRep.getFocusScore() / 10.0 : 9.0);
        }

        // Lỗ hổng đã khắc phục: xuất hiện ở phiên quá khứ nhưng không còn ở phiên gần nhất
        List<String> resolvedWeaknesses = new ArrayList<>();
        List<String> persistentStrengths = new ArrayList<>();

        if (reportsChronological.size() >= 2) {
            InterviewReport lRep = reportsChronological.get(reportsChronological.size() - 1);
            List<String> latestWeaknesses = readJsonList(lRep.getWeaknesses());
            List<String> latestStrengths = readJsonList(lRep.getStrengths());

            for (int i = 0; i < reportsChronological.size() - 1; i++) {
                List<String> pastWeaknesses = readJsonList(reportsChronological.get(i).getWeaknesses());
                for (String pw : pastWeaknesses) {
                    if (pw != null && !pw.isBlank()) {
                        boolean stillPresent = latestWeaknesses.stream()
                                .anyMatch(lw -> lw.toLowerCase().contains(pw.toLowerCase()) || pw.toLowerCase().contains(lw.toLowerCase()));
                        if (!stillPresent && !resolvedWeaknesses.contains(pw)) {
                            resolvedWeaknesses.add(pw);
                        }
                    }
                }
            }
            persistentStrengths.addAll(latestStrengths.stream().limit(5).toList());
        } else if (!reportsChronological.isEmpty()) {
            persistentStrengths.addAll(readJsonList(reportsChronological.get(0).getStrengths()).stream().limit(5).toList());
        }

        return com.devready.interview.dto.response.InterviewProgressionResponse.builder()
                .selectedPosition(filterPos != null ? filterPos : "ALL")
                .availablePositions(availablePositions)
                .totalSessions(matchedSessions.size())
                .averageScore(avgScore)
                .highestScore(highestScore)
                .latestScore(latestScore)
                .firstScore(firstScore)
                .growthPercentage(growthPercentage)
                .hireRatePercentage(hireRate)
                .radarFirstSession(radarFirst)
                .radarLatestSession(radarLatest)
                .timeline(timeline)
                .resolvedWeaknesses(resolvedWeaknesses.stream().limit(4).toList())
                .persistentStrengths(persistentStrengths)
                .build();
    }

    private String extractCvSkills(UUID cvId, String position) {
        if (cvId != null) {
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
        }

        String norm = position != null ? position.toUpperCase() : "";
        if (norm.contains("BACKEND")) {
            return "Java, Spring Boot, SQL, RESTful API, PostgreSQL, Docker";
        } else if (norm.contains("MOBILE")) {
            return "React Native, Flutter, Dart, TypeScript, Android, iOS";
        } else if (norm.contains("FULLSTACK")) {
            return "React.js, Node.js, TypeScript, Spring Boot, PostgreSQL, REST API";
        } else if (norm.contains("DEVOPS")) {
            return "Docker, Kubernetes, CI/CD, AWS, Linux";
        } else if (norm.contains("AI")) {
            return "Python, PyTorch, Machine Learning, Deep Learning, LLM";
        } else if (norm.contains("QA") || norm.contains("TEST")) {
            return "Selenium, Cypress, API Testing, JUnit, Postman";
        }
        return "React.js, TypeScript, Next.js, JavaScript, HTML5, CSS3";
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
        List<InterviewQuestion> rawList = session.getQuestions() != null ? session.getQuestions() :
                questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(session.getId());

        List<InterviewQuestion> qList = rawList.stream()
                .filter(q -> !Boolean.TRUE.equals(q.getIsReserve()))
                .toList();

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
                .durationMinutes(session.getDurationMinutes())
                .activeModules(readJsonList(session.getActiveModules()))
                .unassessedCompetencies(readJsonList(session.getUnassessedCompetencies()))
                .build();
    }

    private InterviewQuestionResponse mapToQuestionResponse(InterviewQuestion q) {
        InterviewAnswerResponse ansResponse = null;
        if (q.getAnswers() != null && !q.getAnswers().isEmpty()) {
            ansResponse = mapToAnswerResponse(q.getAnswers().get(0), q);
        } else {
            Optional<InterviewAnswer> ansOpt = answerRepository.findByQuestionId(q.getId());
            if (ansOpt.isPresent()) {
                ansResponse = mapToAnswerResponse(ansOpt.get(), q);
            }
        }

        String sampleAnswer = q.getSampleAnswer();
        if (sampleAnswer == null || sampleAnswer.isBlank()) {
            sampleAnswer = lookupSampleAnswer(q);
        }

        if (ansResponse != null && (ansResponse.getSuggestedAnswer() == null || ansResponse.getSuggestedAnswer().isBlank())) {
            ansResponse.setSuggestedAnswer(sampleAnswer);
        }

        return InterviewQuestionResponse.builder()
                .id(q.getId())
                .sessionId(q.getSession().getId())
                .content(q.getContent())
                .questionType(q.getQuestionType())
                .category(q.getCategory())
                .module(q.getModule())
                .competency(q.getCompetency())
                .estimatedDurationMinutes(q.getEstimatedDurationMinutes())
                .rubric(q.getRubric())
                .orderIndex(q.getOrderIndex())
                .isFollowUp(q.getIsFollowUp())
                .parentQuestionId(q.getParentQuestionId())
                .expectedKeywords(q.getExpectedKeywords())
                .sampleAnswer(sampleAnswer)
                .answer(ansResponse)
                .createdAt(q.getCreatedAt())
                .build();
    }

    private InterviewAnswerResponse mapToAnswerResponse(InterviewAnswer a, InterviewQuestion q) {
        if (a == null) return null;

        String suggestedAnswer = a.getSuggestedAnswer();
        if (suggestedAnswer == null || suggestedAnswer.isBlank()) {
            suggestedAnswer = lookupSampleAnswer(q);
        }

        return InterviewAnswerResponse.builder()
                .id(a.getId())
                .questionId(a.getQuestion() != null ? a.getQuestion().getId() : (q != null ? q.getId() : null))
                .transcriptText(a.getTranscriptText())
                .audioUrl(a.getAudioUrl())
                .durationSeconds(a.getDurationSeconds())
                .score(a.getScore())
                .feedback(a.getFeedback())
                .suggestedAnswer(suggestedAnswer)
                .polishedAnswer(a.getPolishedAnswer())
                .keyImprovements(a.getKeyImprovements())
                .answeredAt(a.getAnsweredAt())
                .build();
    }

    private String lookupSampleAnswer(InterviewQuestion q) {
        if (q == null) return null;
        String qText = q.getContent() != null ? q.getContent().trim() : "";

        // 1. Tra cứu trực tiếp từ Ngân hàng câu hỏi (interview_question_bank) qua index
        if (questionBankRepository != null && !qText.isBlank()) {
            try {
                Optional<InterviewQuestionBank> bankOpt = questionBankRepository.findFirstByQuestionTrimmed(qText);

                if (bankOpt.isPresent()) {
                    InterviewQuestionBank b = bankOpt.get();
                    if (b.getAnswerDetail() != null && !b.getAnswerDetail().isBlank()) {
                        StringBuilder sb = new StringBuilder(b.getAnswerDetail().trim());
                        if (b.getCodeExamples() != null && !b.getCodeExamples().isBlank() && !b.getCodeExamples().equals("[]")) {
                            try {
                                JsonNode codeNode = objectMapper.readTree(b.getCodeExamples());
                                if (codeNode.isArray() && codeNode.size() > 0) {
                                    for (JsonNode cn : codeNode) {
                                        String lang = cn.path("language").asText("code");
                                        String codeSnippet = cn.path("code").asText("");
                                        if (!codeSnippet.isBlank()) {
                                            sb.append("\n\n*Ví dụ mã nguồn minh họa (").append(lang).append("):*\n```")
                                              .append(lang.toLowerCase()).append("\n").append(codeSnippet.trim()).append("\n```");
                                        }
                                    }
                                }
                            } catch (Exception ignored) {}
                        }
                        return sb.toString();
                    }
                }
            } catch (Exception ignored) {}
        }

        // 2. Nếu là câu hỏi suy luận động (SITUATIONAL / BEHAVIORAL / TECHNICAL)
        String keywords = q.getExpectedKeywords() != null ? q.getExpectedKeywords() : "";
        QuestionType type = q.getQuestionType();

        if (type == QuestionType.SITUATIONAL) {
            return "Lời giải mẫu & Quy trình xử lý sự cố chuẩn:\n" +
                   "1. Giám sát & Cô lập sự cố: Kiểm tra Metrics, APM, Logs hệ thống để xác định vị trí và nguyên nhân gây lỗi/nghẽn.\n" +
                   "2. Biện pháp ứng cứu tức thời: Kích hoạt cơ chế dự phòng (Rollback phiên bản ổn định, scale pod, kích hoạt read-replica / Redis cache, hoặc áp dụng Rate Limiting / Circuit Breaker).\n" +
                   "3. Khắc phục triệt để nguyên nhân gốc (Root cause): Tối ưu hóa câu truy vấn, đánh chỉ mục (Index) chính xác, vá lỗi rò rỉ bộ nhớ hoặc điều chỉnh Connection Pool.\n" +
                   "4. Đánh giá sau sự cố (Post-mortem): Ghi nhận tài liệu, thiết lập cảnh báo sớm chủ động để không tái diễn sự cố tương tự.\n" +
                   (!keywords.isBlank() ? "\n*Thuật ngữ kỹ thuật trọng tâm:* " + keywords : "");
        } else if (type == QuestionType.BEHAVIORAL) {
            return "Khung câu trả lời mẫu chuẩn theo mô hình STAR:\n" +
                   "- Situation (Bối cảnh): Nêu rõ dự án thực tế, thời điểm và nguyên nhân xuất hiện bất đồng quan điểm hoặc khó khăn cần giải quyết.\n" +
                   "- Task (Nhiệm vụ): Trọng trách của bạn và mục tiêu chung của toàn đội ngũ (đảm bảo tiến độ, hiệu năng hoặc trải nghiệm người dùng).\n" +
                   "- Action (Hành động): Chủ động lắng nghe phản hồi, tổ chức trao đổi dựa trên dữ liệu/prototype thực chứng, tôn trọng đồng nghiệp và cùng nhau đi đến giải pháp hài hòa nhất.\n" +
                   "- Result (Kết quả): Bài toán được giải quyết trọn vẹn, tính năng phát hành đúng tiến độ và tăng cường sự tin cậy trong nội bộ nhóm.\n" +
                   (!keywords.isBlank() ? "\n*Kỹ năng & Từ khóa trọng tâm:* " + keywords : "");
        } else if (type == QuestionType.WARM_UP) {
            return "Khung câu trả lời giới thiệu bản thân mẫu:\n" +
                   "Trình bày mạch lạc trong 2-3 phút: Tên, học vấn/chuyên ngành, các công nghệ và kỹ năng cốt lõi sở trường, 1-2 dự án tiêu biểu bạn đã trực tiếp xây dựng (nêu bật vai trò, giải pháp kỹ thuật và kết quả đạt được), cùng định hướng phát triển và mục tiêu cống hiến cho vị trí ứng tuyển.";
        }

        return "Lời giải mẫu & Hướng dẫn kỹ thuật:\n" +
               "1. Khái niệm cốt lõi: Giải thích định nghĩa, bản chất và nguyên lý vận hành ngầm (Under the hood) của công nghệ.\n" +
               "2. Cơ chế hoạt động: Phân tích luồng xử lý dữ liệu, ưu điểm, nhược điểm và sự đánh đổi (trade-off).\n" +
               "3. Ứng dụng thực tế & Lưu ý: Nêu rõ kịch bản áp dụng trong dự án thực tế, các lỗi phổ biến thường gặp và phương pháp tối ưu hiệu năng.\n" +
               (!keywords.isBlank() ? "\n*Thuật ngữ kỹ thuật cốt lõi:* " + keywords : "");
    }

    private InterviewReportResponse mapToReportResponse(InterviewReport r) {
        List<RecommendedResourceDto> recommendedResourcesList = Collections.emptyList();
        if (r.getRecommendedResources() != null && !r.getRecommendedResources().isBlank()) {
            try {
                recommendedResourcesList = objectMapper.readValue(
                        r.getRecommendedResources(),
                        new TypeReference<List<RecommendedResourceDto>>() {}
                );
            } catch (Exception e) {
                log.debug(">>> [Interview] Lỗi đọc JSON recommendedResources: {}", e.getMessage());
            }
        }

        UUID cvId = (r.getSession() != null) ? r.getSession().getCvId() : null;
        UUID cvAnalysisId = null;
        if (cvId != null) {
            Optional<CvAnalysis> cvAnalysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId);
            if (cvAnalysisOpt.isPresent()) {
                cvAnalysisId = cvAnalysisOpt.get().getId();
            }
        }

        List<String> techDetails = readJsonList(r.getTechnicalDetails());
        String techTip = r.getTechnicalTip();
        if (techDetails.isEmpty() && r.getTechnicalScore() != null) {
            float s = r.getTechnicalScore();
            techDetails = s >= 75
                    ? List.of("Nắm chắc các khái niệm nền tảng và best practices chuyên môn.", "Khả năng liên hệ kiến thức với các bài toán thực tế tự tin.")
                    : (s >= 50
                    ? List.of("Nắm được khái niệm cơ bản nhưng còn lúng túng khi giải thích sâu.", "Có tư duy công nghệ đúng đắn nhưng thiếu dẫn chứng thực chiến.")
                    : List.of("Hổng kiến thức nền tảng trọng tâm của vị trí ứng tuyển.", "Chưa trình bày được giải pháp kỹ thuật cụ thể cho câu hỏi."));
            techTip = s >= 70 ? "Tiếp tục đào sâu vào kiến trúc hệ thống và tối ưu hiệu năng." : "Ưu tiên ôn tập theo lộ trình Flashcards và làm lại các bài Quiz chuyên môn.";
        }

        List<String> probDetails = readJsonList(r.getProblemSolvingDetails());
        String probTip = r.getProblemSolvingTip();
        if (probDetails.isEmpty() && r.getProblemSolvingScore() != null) {
            float s = r.getProblemSolvingScore();
            probDetails = s >= 75
                    ? List.of("Tiếp cận bài toán có phương pháp, biết phân tách vấn đề.", "Tư duy logic nhạy bén, phản xạ tốt trước câu hỏi đổi yêu cầu.")
                    : (s >= 50
                    ? List.of("Đưa ra được hướng giải quyết nhưng chưa tính hết các edge cases.", "Giải pháp xử lý được phần ngọn nhưng chưa đào sâu root cause.")
                    : List.of("Lúng túng khi tiếp nhận đề bài, chưa có quy trình phân tích.", "Giải pháp đưa ra còn mơ hồ hoặc chưa khả thi trong thực tế."));
            probTip = s >= 70 ? "Rèn luyện thêm kỹ năng thiết kế hệ thống chịu tải cao." : "Hãy áp dụng mô hình STAR hoặc phương pháp 5 Whys khi đối mặt với tình huống hóc búa.";
        }

        List<String> commDetails = readJsonList(r.getCommunicationDetails());
        String commTip = r.getCommunicationTip();
        if (commDetails.isEmpty() && r.getCommunicationScore() != null) {
            float s = r.getCommunicationScore();
            commDetails = s >= 75
                    ? List.of("Trình bày mạch lạc, tự tin và phát âm rõ ràng.", "Cấu trúc câu trả lời logic, tập trung vào trọng tâm.")
                    : (s >= 50
                    ? List.of("Diễn đạt đôi chỗ còn dài dòng hoặc dùng nhiều từ đệm.", "Chưa biết cách tóm lược ý chính khi trả lời câu hỏi rộng.")
                    : List.of("Câu trả lời thiếu cấu trúc rõ ràng, diễn đạt còn ấp úng.", "Khả năng giải thích khái niệm phức tạp một cách đơn giản còn yếu."));
            commTip = s >= 70 ? "Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực." : "Áp dụng nguyên tắc 'Kết luận trước - Diễn giải sau' để câu trả lời luôn sắc bén.";
        }

        List<String> focDetails = readJsonList(r.getFocusDetails());
        String focTip = r.getFocusTip();
        if (focDetails.isEmpty() && r.getFocusScore() != null && r.getFocusScore() > 0.0f) {
            float s = r.getFocusScore();
            focDetails = s >= 75
                    ? List.of("Duy trì giao tiếp bằng mắt trực diện với camera tự nhiên, ổn định.", "Ít đảo mắt hoặc phân tâm bởi các yếu tố bên ngoài.")
                    : List.of("Thỉnh thoảng nhìn lệch khỏi camera hoặc nhìn xuống trong lúc trả lời.", "Độ tập trung có xu hướng giảm nhẹ về cuối câu hỏi dài.");
            focTip = s >= 75 ? "Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại." : "Đặt camera ngang tầm mắt và dán điểm đánh dấu nhỏ cạnh webcam để dễ định hình ánh nhìn.";
        }

        List<String> attDetails = readJsonList(r.getAttireDetails());
        String attTip = r.getAttireTip();
        if (attDetails.isEmpty() && r.getAttireScore() != null && r.getAttireScore() > 0.0f) {
            float s = r.getAttireScore();
            attDetails = s >= 75
                    ? List.of("Trang phục lịch sự, chỉnh chu phù hợp với môi trường công nghệ.", "Tư thế ngồi thẳng thắn, góc máy quay ngang tầm mắt, đủ sáng.")
                    : List.of("Trang phục ở mức chấp nhận được, có thể nâng cấp thêm tính chuyên nghiệp.", "Ánh sáng phòng hơi tối khiến khung hình chưa thật sự rõ nét.");
            attTip = s >= 75 ? "Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng." : "Cải thiện nguồn sáng chiếu trực diện vào khuôn mặt và ngồi vững vàng trong suốt buổi.";
        }

        return InterviewReportResponse.builder()
                .id(r.getId())
                .sessionId(r.getSession().getId())
                .cvId(cvId)
                .cvAnalysisId(cvAnalysisId)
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
                .recommendedResources(recommendedResourcesList)
                .unassessedCompetencies(readJsonList(r.getUnassessedCompetencies()))
                .technicalDetails(techDetails)
                .technicalTip(techTip)
                .problemSolvingDetails(probDetails)
                .problemSolvingTip(probTip)
                .communicationDetails(commDetails)
                .communicationTip(commTip)
                .focusDetails(focDetails)
                .focusTip(focTip)
                .attireDetails(attDetails)
                .attireTip(attTip)
                .evaluatedAt(r.getEvaluatedAt())
                .build();
    }

    private List<RecommendedResourceDto> buildRecommendedResources(InterviewSession session, List<String> weaknesses) {
        List<RecommendedResourceDto> resources = new ArrayList<>();
        Set<String> searchKeywords = new LinkedHashSet<>();

        // 1. Thu thập từ khóa từ vị trí ứng tuyển
        if (session.getPosition() != null && !session.getPosition().isBlank()) {
            searchKeywords.add(session.getPosition().trim());
        }

        // 2. Thu thập từ khóa từ điểm yếu
        if (weaknesses != null) {
            for (String w : weaknesses) {
                if (w != null && !w.isBlank()) {
                    String clean = w.replaceAll("(?i)(lỗ hổng|kiến thức về|kỹ năng|cần cải thiện|cần ôn tập|chưa nắm vững|yếu về|về)\\s*", "").trim();
                    if (!clean.isBlank() && clean.length() < 30) {
                        searchKeywords.add(clean);
                    }
                }
            }
        }

        // 3. Tìm Quizzes phù hợp
        if (quizRepository != null) {
            for (String kw : searchKeywords) {
                if (resources.stream().filter(r -> "QUIZ".equals(r.getResourceType())).count() >= 3) break;
                try {
                    List<Quiz> quizzes = quizRepository.findTop3ByIsActiveTrueAndTopicContainingIgnoreCase(kw);
                    if (quizzes.isEmpty()) {
                        quizzes = quizRepository.findTop3ByIsActiveTrueAndTitleContainingIgnoreCase(kw);
                    }
                    for (Quiz q : quizzes) {
                        boolean alreadyAdded = resources.stream()
                                .anyMatch(r -> "QUIZ".equals(r.getResourceType()) && Objects.equals(r.getResourceId(), q.getId()));
                        if (!alreadyAdded) {
                            resources.add(RecommendedResourceDto.builder()
                                    .resourceType("QUIZ")
                                    .resourceId(q.getId())
                                    .title(q.getTitle())
                                    .topic(q.getTopic())
                                    .targetUrl("/quizzes/" + q.getId() + "/take")
                                    .matchedWeakness("Luyện trắc nghiệm củng cố: " + (q.getTopic() != null ? q.getTopic() : kw))
                                    .build());
                        }
                        if (resources.stream().filter(r -> "QUIZ".equals(r.getResourceType())).count() >= 3) break;
                    }
                } catch (Exception ex) {
                    log.debug(">>> Lỗi query Quiz cho từ khóa {}: {}", kw, ex.getMessage());
                }
            }

            // Fallback: Nếu chưa có Quiz nào, lấy 2 quiz active bất kỳ để ứng viên luyện tập
            if (resources.stream().noneMatch(r -> "QUIZ".equals(r.getResourceType()))) {
                try {
                    var defaultQuizzes = quizRepository.findByIsActiveTrue(PageRequest.of(0, 2)).getContent();
                    for (Quiz q : defaultQuizzes) {
                        resources.add(RecommendedResourceDto.builder()
                                .resourceType("QUIZ")
                                .resourceId(q.getId())
                                .title(q.getTitle())
                                .topic(q.getTopic())
                                .targetUrl("/quizzes/" + q.getId() + "/take")
                                .matchedWeakness("Đề xuất luyện tập tổng hợp")
                                .build());
                    }
                } catch (Exception ignored) {}
            }
        }

        // 4. Tìm Flashcard Sets phù hợp
        if (flashcardSetRepository != null) {
            for (String kw : searchKeywords) {
                if (resources.stream().filter(r -> "FLASHCARD".equals(r.getResourceType())).count() >= 2) break;
                try {
                    var flashcards = flashcardSetRepository.findByTopicContainingIgnoreCase(kw, PageRequest.of(0, 2)).getContent();
                    if (flashcards.isEmpty()) {
                        flashcards = flashcardSetRepository.findByTitleContainingIgnoreCase(kw, PageRequest.of(0, 2)).getContent();
                    }
                    for (FlashcardSet fs : flashcards) {
                        boolean alreadyAdded = resources.stream()
                                .anyMatch(r -> "FLASHCARD".equals(r.getResourceType()) && Objects.equals(r.getResourceId(), fs.getId()));
                        if (!alreadyAdded) {
                            resources.add(RecommendedResourceDto.builder()
                                    .resourceType("FLASHCARD")
                                    .resourceId(fs.getId())
                                    .title(fs.getTitle())
                                    .topic(fs.getTopic())
                                    .targetUrl("/flashcards/" + fs.getId() + "/study")
                                    .matchedWeakness("Bộ thẻ ghi nhớ thuật ngữ: " + (fs.getTopic() != null ? fs.getTopic() : kw))
                                    .build());
                        }
                        if (resources.stream().filter(r -> "FLASHCARD".equals(r.getResourceType())).count() >= 2) break;
                    }
                } catch (Exception ex) {
                    log.debug(">>> Lỗi query Flashcard cho từ khóa {}: {}", kw, ex.getMessage());
                }
            }
        }

        return resources;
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

    private String writeJsonString(Object obj) {
        if (obj == null) return "[]";
        try {
            return objectMapper.writeValueAsString(obj);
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

    private String formatBankSampleAnswer(InterviewQuestionBank b) {
        if (b == null) return "";
        StringBuilder sb = new StringBuilder();
        if (b.getAnswerDetail() != null && !b.getAnswerDetail().isBlank()) {
            sb.append(b.getAnswerDetail().trim());
        }
        if (b.getCodeExamples() != null && !b.getCodeExamples().isBlank()) {
            if (!sb.isEmpty()) sb.append("\n\nVí dụ code:\n");
            sb.append(b.getCodeExamples().trim());
        }
        return sb.toString();
    }
}
