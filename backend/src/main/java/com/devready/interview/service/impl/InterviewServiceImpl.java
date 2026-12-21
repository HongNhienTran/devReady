package com.devready.interview.service.impl;

import com.devready.ai.interview.InterviewAiEngine;
import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionBatchResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;
import com.devready.ai.interview.dto.QuestionGenerationContext;
import com.devready.ai.service.AiService;
import com.devready.ai.service.AiTask;
import com.devready.ai.service.AiTool;
import com.devready.candidate.dto.response.CandidateRoadmapResponse;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateReadinessRepository;
import com.devready.candidate.repository.CandidateRepository;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.dto.request.FinishInterviewRequest;
import com.devready.interview.dto.request.StartInterviewRequest;
import com.devready.interview.dto.request.SubmitAnswerRequest;
import com.devready.interview.dto.response.InterviewAnswerResponse;
import com.devready.interview.dto.response.InterviewProgressionResponse;
import com.devready.interview.dto.response.InterviewQuestionHintResponse;
import com.devready.interview.dto.response.InterviewQuestionResponse;
import com.devready.interview.dto.response.InterviewReportResponse;
import com.devready.interview.dto.response.InterviewRoadmapResponse;
import com.devready.interview.dto.response.InterviewSessionResponse;
import com.devready.interview.dto.response.InterviewStarRewriteResponse;
import com.devready.interview.dto.response.QuickDrillConfigResponse;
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
import com.devready.interview.service.ContextualTransitionService;
import com.devready.interview.service.InterviewQuestionBankService;
import com.devready.interview.service.InterviewQuestionPlanner;
import com.devready.interview.service.InterviewService;
import com.devready.interview.service.InterviewStateMachine;
import com.devready.interview.service.InterviewStreamingService;
import com.devready.interview.service.QuestionDeduplicator;
import com.devready.interview.service.TextToSpeechService;
import com.devready.resume.dto.request.EvaluateCvRequest;
import com.devready.resume.dto.response.CvAnalysisResponse;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.entity.CvData;
import com.devready.resume.repository.CvAnalysisRepository;
import com.devready.resume.repository.CvDataRepository;
import com.devready.resume.service.ResumeService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.devready.interview.service.StarRewritePolicy;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewServiceImpl implements InterviewService {

    /** Số phiên gần nhất của ứng viên được xét để tránh hỏi lại câu cũ. */
    private static final int RECENT_SESSION_WINDOW = 5;

    /** Nội dung lưu cho câu ứng viên bấm "Bỏ qua" (không trả lời). */
    public static final String SKIPPED_ANSWER_TEXT = InterviewLogEntry.SKIPPED_ANSWER_TEXT;
    /** Nhận xét lưu cho câu bị bỏ qua. */
    public static final String SKIPPED_ANSWER_FEEDBACK = "Ứng viên đã bỏ qua câu hỏi này.";

    private final CandidateRepository candidateRepository;
    private final CandidateReadinessRepository candidateReadinessRepository;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final InterviewAnswerRepository answerRepository;
    private final InterviewReportRepository reportRepository;
    private final InterviewQuestionBankRepository questionBankRepository;
    private final InterviewQuestionBankService questionBankService;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final CvDataRepository cvDataRepository;
    private final ResumeService resumeService;

    private final InterviewAiEngine aiEngine;
    private final InterviewStateMachine stateMachine;
    private final InterviewStreamingService streamingService;
    private final ObjectMapper objectMapper;
    private final InterviewQuestionPlanner questionPlanner;
    private final QuestionDeduplicator questionDeduplicator;
    private final TextToSpeechService textToSpeechService;
    private final ContextualTransitionService contextualTransitionService;
    private final AiService aiService;

    /**
     * Khởi tạo phiên phỏng vấn mới cho ứng viên.
     * Phân bổ câu hỏi theo vị trí, cấp độ, thời lượng, module và thông tin CV;
     * kết hợp Question Bank và AI để tạo bộ câu hỏi phù hợp.
     */
    @Override
    @Transactional
    public InterviewSessionResponse startInterview(UUID candidateId, StartInterviewRequest request) {
        if (candidateId == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Candidate ID không hợp lệ");
        }
        if (request.getTopic() == null || request.getTopic().trim().isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Bản mô tả công việc (JD) hoặc chủ đề phỏng vấn không được để trống");
        }

        // 0. Đảm bảo bản ghi Candidate tồn tại trong database (tránh lỗi khóa ngoại
        // interview_sessions_candidate_id_fkey)
        if (candidateRepository != null && !candidateRepository.existsById(candidateId)) {
            candidateRepository.save(Candidate.builder().id(candidateId).build());
        }

        String cvSkills = extractCvSkills(request.getCvId(), request.getPosition());
        List<String> cvProjects = extractCvProjects(request.getCvId());
        String cvMissingSkills = extractCvMissingSkills(request.getCvId());

        log.info(">>> [Interview] Khởi tạo phiên phỏng vấn cho candidate: {} - Vị trí: {} - Level: {}",
                candidateId, request.getPosition(), request.getLevel());

        String safeTopic = request.getTopic() != null && request.getTopic().length() > 250
                ? request.getTopic().substring(0, 250)
                : request.getTopic();

        Map<String, Boolean> effectiveModules = request.getModules() != null
                ? new java.util.HashMap<>(request.getModules())
                : new java.util.HashMap<>();
        effectiveModules.putIfAbsent("CODING", false);
        effectiveModules.putIfAbsent("coding", false);

        // 1. Xác định số lượng câu hỏi và phân bổ theo module (Mục 1 & 3)
        InterviewQuestionPlanner.InterviewPlan plan = questionPlanner.planInterview(
                request.getPosition(),
                request.getLevel(),
                request.getDurationMinutes(),
                effectiveModules);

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
                .currentStage(InterviewStage.GREETING)
                .currentQuestionIndex(0)
                .startedAt(Instant.now())
                .build();

        session = sessionRepository.save(session);

        // Câu đã hỏi ở các phiên gần đây: chỉ hỏi lại khi không còn câu mới phù hợp
        Set<String> recentQuestions = recentQuestionContents(candidateId, session.getId());

        // 2. Truy vấn question bank và chọn các câu hỏi phù hợp cho từng module (Mục 2
        // - Bước 2)
        Map<InterviewModule, List<InterviewQuestionBank>> bankQuestionsByModule = Collections.emptyMap();
        InterviewBlueprintDto blueprint = null;
        if (questionBankService != null) {
            try {
                blueprint = questionBankService.buildInterviewBlueprint(
                        request.getPosition(),
                        request.getLevel(),
                        request.getTopic(),
                        cvSkills,
                        cvProjects,
                        cvMissingSkills);
                bankQuestionsByModule = questionBankService.findQuestionsByModules(
                        request.getPosition(),
                        request.getLevel(),
                        request.getTopic(),
                        cvSkills,
                        plan.getEnabledModules(),
                        recentQuestions);
            } catch (Exception ex) {
                log.warn(">>> [InterviewService] Lỗi truy vấn câu hỏi theo module từ Question Bank: {}",
                        ex.getMessage());
            }
        }

        // Kỹ năng đã chuẩn hóa (ưu tiên công nghệ trong JD) dùng khi đổi câu để cân
        // category
        // Không có blueprint (Ngân hàng lỗi) thì dùng chủ đề + kỹ năng CV, để vẫn phân
        // biệt được câu khớp và câu bù
        List<String> selectionSkills = blueprint != null && blueprint.getMatchedTechStacks() != null
                && !blueprint.getMatchedTechStacks().isEmpty()
                        ? blueprint.getMatchedTechStacks()
                        : Stream.concat(
                                CvSkillNormalizer.fromList(request.getTopic(), objectMapper).stream(),
                                CvSkillNormalizer.fromList(cvSkills, objectMapper).stream())
                                .distinct().toList();

        List<GeneratedQuestionDto> chosenQuestions = new ArrayList<>();
        Map<InterviewModule, Integer> neededCountPerModule = new EnumMap<>(InterviewModule.class);
        Map<InterviewModule, List<String>> missingCompetenciesPerModule = new EnumMap<>(InterviewModule.class);
        Set<String> chosenQuestionContents = new HashSet<>();

        String candidateLvl = request.getLevel() != null ? request.getLevel().toUpperCase() : "FRESHER";
        boolean isIntern = candidateLvl.contains("INTERN");

        // Số câu đã chọn theo category, dùng để các module không cùng dồn vào một chủ
        // đề
        Map<String, Integer> categoryUsage = new HashMap<>();

        for (Map.Entry<InterviewModule, InterviewQuestionPlanner.ModulePlan> entry : plan.getModulePlans().entrySet()) {
            InterviewModule mod = entry.getKey();
            int targetCount = entry.getValue().getTargetQuestionCount();
            List<String> targetComps = entry.getValue().getTargetCompetencies();

            // Nếu module CODING không được bật (coding=false), tuyệt đối không chọn câu
            // CODING
            if (mod == InterviewModule.CODING && !plan.getEnabledModules().contains(InterviewModule.CODING)) {
                continue;
            }

            List<InterviewQuestionBank> availableInBank = bankQuestionsByModule.getOrDefault(mod,
                    Collections.emptyList());
            int pickedCount = 0;

            List<InterviewQuestionBank> remaining = new ArrayList<>(availableInBank);
            while (pickedCount < targetCount && !remaining.isEmpty()) {
                InterviewQuestionBank b = takeLeastUsedCategory(remaining, categoryUsage, selectionSkills,
                        recentQuestions);
                if (!questionDeduplicator.isDuplicate(b.getQuestion(), chosenQuestionContents)) {
                    String comp = (targetComps != null && pickedCount < targetComps.size())
                            ? targetComps.get(pickedCount)
                            : mod.getDescription();

                    chosenQuestions.add(GeneratedQuestionDto.builder()
                            .content(b.getQuestion())
                            .module(mod.name())
                            .competency(comp)
                            .questionType(b.getQuestionType() != null ? b.getQuestionType() : "TECHNICAL")
                            .category(b.getCategory())
                            .difficulty(b.getDifficultyLevel() != null ? b.getDifficultyLevel().getLegacyLabel()
                                    : (isIntern ? "CƠ BẢN" : "TRUNG BÌNH"))
                            .expectedKeywords(b.getTags() != null ? b.getTags() : b.getCategory())
                            .sampleAnswer(formatBankSampleAnswer(b))
                            .rubric("1đ: Chưa đạt/Sai cơ bản; 2đ: Dưới trung bình; 3đ: Đạt chuẩn/Đủ ý cơ bản; 4đ: Phân tích tốt; 5đ: Xuất sắc, giải thích chuyên sâu")
                            .estimatedDurationMinutes(mod.getEstimatedDuration(candidateLvl))
                            .source("QUESTION_BANK")
                            .build());

                    chosenQuestionContents.add(b.getQuestion());
                    categoryUsage.merge(categoryKey(b), 1, Integer::sum);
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
        log.info(">>> [InterviewService] Tạo PV sessionId={} | position={} | level={} | bankChosen={} | needLLM={}",
                session.getId(), request.getPosition(), request.getLevel(), chosenQuestions.size(), totalMissing);
        if (totalMissing == 0) {
            log.info(">>> [InterviewService] sessionId={}: QuestionBank đã đủ câu hỏi, không cần gọi AI LLM.",
                    session.getId());
        } else if (aiEngine == null) {
            log.warn(">>> [InterviewService] sessionId={}: Cần sinh {} câu nhưng aiEngine=null, bỏ qua LLM.",
                    session.getId(), totalMissing);
        }
        if (totalMissing > 0 && aiEngine != null) {
            try {
                List<String> detectedProjects = (blueprint != null && blueprint.getDetectedProjects() != null)
                        ? blueprint.getDetectedProjects()
                        : Collections.emptyList();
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
                        .existingQuestionContentsToAvoid(
                                Stream.concat(chosenQuestionContents.stream(), recentQuestions.stream())
                                        .distinct().toList())
                        .tools(buildInterviewPlanningTools(candidateId, request.getPosition()))
                        .build();

                GeneratedQuestionBatchResult batchResult = aiEngine.generateMissingModuleQuestions(genContext);
                if (batchResult != null && batchResult.getQuestions() != null) {
                    for (GeneratedQuestionDto llmQ : batchResult.getQuestions()) {
                        InterviewModule m = InterviewModule.fromString(llmQ.getModule());
                        // Tuyệt đối không chọn câu CODING nếu coding=false
                        if (m == InterviewModule.CODING && !plan.getEnabledModules().contains(InterviewModule.CODING)) {
                            continue;
                        }

                        // 5. Kiểm tra câu hỏi mới trùng lặp với database và câu hỏi đã chọn (Mục 2 -
                        // Bước 5)
                        if (!questionDeduplicator.isDuplicate(llmQ.getContent(), chosenQuestionContents)) {
                            // 6. Validate nội dung, Position, Level, module, độ khó, đáp án, rubric, thời
                            // lượng (Mục 2 - Bước 6)
                            if (llmQ.getContent() != null && llmQ.getContent().trim().length() >= 15) {
                                if (llmQ.getEstimatedDurationMinutes() == null
                                        || llmQ.getEstimatedDurationMinutes() <= 0) {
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

        // 7. Sắp xếp và cố định bộ câu hỏi theo đúng 8 trạng thái độc lập của FSM:
        // #1 GREETING (1) -> #2 WARM_UP (1) -> #3..#7 TECHNICAL_CORE (5) -> #8
        // FOLLOW_UP_DEEP_DIVE (1)
        // -> #9 SYSTEM_SCENARIO (1) -> #10 BEHAVIORAL_STAR (1) -> #11 WRAP_UP (1) ->
        // COMPLETED
        List<GeneratedQuestionDto> finalQuestions = assembleFsmOrderedQuestions(
                request,
                blueprint,
                chosenQuestions,
                bankQuestionsByModule,
                chosenQuestionContents,
                recentQuestions,
                selectionSkills,
                plan,
                isIntern);
        Set<String> assessedModules = finalQuestions.stream()
                .map(GeneratedQuestionDto::getModule)
                .filter(Objects::nonNull)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        // Cập nhật trạng thái module và năng lực vào session
        session.setActiveModules(writeJsonString(new ArrayList<>(assessedModules)));
        session.setUnassessedCompetencies(writeJsonString(plan.getUnassessedCompetencies()));
        sessionRepository.save(session);

        List<InterviewQuestion> questions = new ArrayList<>();
        int defaultIdx = 1;
        TargetLevel sessionTargetLevel = TargetLevel.fromSessionLevel(request.getLevel());
        for (GeneratedQuestionDto dto : finalQuestions) {
            String safeContent = dto.getContent() != null && !dto.getContent().isBlank()
                    ? dto.getContent()
                    : "Hãy chia sẻ về kinh nghiệm lập trình và kỹ năng thế mạnh của bạn.";
            String category = trimToNull(dto.getCategory());
            String safeCategory = category != null && category.length() > 90
                    ? category.substring(0, 90)
                    : category;
            int safeOrder = defaultIdx;

            QuestionType parsedType = parseQuestionType(dto.getQuestionType());
            // Lưu đủ và sạch các trường như một dòng interview_question_bank
            InterviewQuestion q = InterviewQuestion.builder()
                    .session(session)
                    .content(safeContent.trim())
                    .questionType(parsedType)
                    .module(InterviewModule.fromString(dto.getModule()).name())
                    .competency(trimToNull(dto.getCompetency()))
                    .category(safeCategory)
                    .difficultyLevel(resolveInitialDifficulty(dto.getDifficulty(), sessionTargetLevel))
                    .orderIndex(safeOrder)
                    .isFollowUp(parsedType == QuestionType.FOLLOW_UP)
                    .expectedKeywords(trimToNull(dto.getExpectedKeywords()))
                    .sampleAnswer(trimToNull(dto.getSampleAnswer()))
                    .rubric(trimToNull(dto.getRubric()))
                    .estimatedDurationMinutes(dto.getEstimatedDurationMinutes())
                    .build();

            // Đáp án do LLM sinh bị thiếu hoặc chỉ là placeholder: lấy từ ngân hàng câu
            // hỏi,
            // không có thì tạm lưu khung mẫu theo loại câu. Khung mẫu bị isUsableAnswerKey
            // loại ra nên lúc chấm điểm LLM vẫn viết đáp án thật và ghi đè lại.
            if (!isUsableAnswerKey(q.getSampleAnswer())) {
                q.setSampleAnswer(lookupSampleAnswer(q));
            }

            questions.add(q);
            defaultIdx++;
        }

        questions = questionRepository.saveAll(questions);

        // === PRE-FETCH: Lưu sẵn câu dự phòng KHÓ HƠN cho từng câu kỹ thuật ===
        // Mục đích: khi ứng viên đạt >= 85đ, có thể swap ngay lập tức mà không cần DB
        // query bổ sung.
        // Chỉ nhận câu khó hơn hẳn câu gốc và không vượt trần cấp bậc (INTERN tối đa
        // Trung bình).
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
                    DifficultyLevel currentDiff = techQ.getDifficultyLevel();
                    List<DifficultyLevel> harder = harderDifficultiesFor(currentDiff, sessionTargetLevel);
                    if (harder.isEmpty()) {
                        continue; // đã ở trần độ khó của cấp bậc hoặc chưa rõ độ khó
                    }
                    String baseCategory = stripDifficultySuffix(techQ.getCategory());
                    InterviewQuestionBank reserve = findUnseenReplacement(
                            request.getPosition(),
                            sessionTargetLevel,
                            harder,
                            InterviewModule.fromString(techQ.getModule()),
                            baseCategory,
                            techQ.getExpectedKeywords(),
                            allUsed,
                            recentQuestions);
                    if (reserve != null
                            && isHarderReplacement(reserve.getDifficultyLevel(), currentDiff, sessionTargetLevel)) {
                        allUsed.add(reserve.getQuestion()); // tránh trùng nhau giữa các reserve
                        DifficultyLevel reserveDiff = reserve.getDifficultyLevel();
                        // Nhãn luôn lấy category thật của câu trong Ngân hàng
                        String categoryPrefix = stripDifficultySuffix(reserve.getCategory());
                        InterviewQuestion reserveQ = InterviewQuestion.builder()
                                .session(session)
                                .content(reserve.getQuestion())
                                .questionType(QuestionType.TECHNICAL)
                                .module(techQ.getModule())
                                .category(categoryPrefix + " (" + reserveDiff.getLabel() + ")")
                                .difficultyLevel(reserveDiff)
                                .orderIndex(techQ.getOrderIndex()) // cùng orderIndex với câu gốc tương ứng
                                .isFollowUp(false)
                                .isReserve(true) // đánh dấu là câu dự phòng
                                .parentQuestionId(techQ.getId()) // liên kết với câu gốc tương ứng
                                .expectedKeywords(reserve.getTags() != null ? reserve.getTags() : reserve.getCategory())
                                .sampleAnswer(formatBankSampleAnswer(reserve))
                                .build();
                        reserveQuestions.add(reserveQ);
                        log.info(">>> [InterviewService] Pre-fetch câu {} dự phòng cho order#{}: {}",
                                reserveDiff.getLabel(), techQ.getOrderIndex(), reserve.getQuestion());
                    }
                }

                if (!reserveQuestions.isEmpty()) {
                    questionRepository.saveAll(reserveQuestions);
                    log.info(">>> [InterviewService] Đã lưu {} câu dự phòng khó hơn cho session {}",
                            reserveQuestions.size(), session.getId());
                }
            } catch (Exception e) {
                log.warn(
                        ">>> [InterviewService] Pre-fetch câu dự phòng không thành công (không ảnh hưởng phỏng vấn): {}",
                        e.getMessage());
            }
        }
        // === Kết thúc Pre-fetch ===

        // Không thay thế instance ArrayList mới vào session.setQuestions() để tránh lỗi
        // Hibernate orphanRemoval
        if (session.getQuestions() != null) {
            session.getQuestions().clear();
            session.getQuestions().addAll(questions);
        }

        // Phát sự kiện bắt đầu phỏng vấn qua SSE (bọc try-catch an toàn để không làm
        // rollback transaction)
        if (!questions.isEmpty()) {
            try {
                InterviewQuestion firstQ = questions.get(0);
                String firstContent = displayContent(firstQ);
                streamingService.sendEvent(session.getId(), "QUESTION_READY", Map.of(
                        "questionId", firstQ.getId().toString(),
                        "orderIndex", firstQ.getOrderIndex(),
                        "content", firstContent,
                        "type", firstQ.getQuestionType().name()));
                try {
                    streamingService.streamTypewriter(session.getId(), "QUESTION_READY", firstContent);
                } catch (Exception streamEx) {
                    log.debug(">>> Lỗi stream typewriter câu đầu: {}", streamEx.getMessage());
                }
            } catch (Exception sseEx) {
                log.warn(">>> [Interview] Gửi sự kiện SSE QUESTION_READY ban đầu không thành công: {}",
                        sseEx.getMessage());
            }
        }

        // === PRE-WARM TTS REDIS: Nạp sẵn giọng đọc cho 2 câu hỏi đầu tiên để câu #1
        // phát tức thì không bị nghẽn ===
        if (textToSpeechService != null && !questions.isEmpty()) {
            List<String> questionContents = questions.stream()
                    .filter(q -> !Boolean.TRUE.equals(q.getIsReserve()))
                    .map(InterviewQuestion::getContent)
                    .filter(c -> c != null && !c.isBlank())
                    .limit(2)
                    .toList();
            CompletableFuture.runAsync(() -> {
                for (String qText : questionContents) {
                    try {
                        textToSpeechService.synthesizeSpeech(qText, "vi-VN-HoaiMyNeural", null, null);
                    } catch (Exception ex) {
                        log.debug(">>> [TTS Pre-warm] Error caching question: {}", ex.getMessage());
                    }
                }
            });
        }

        return mapToSessionResponse(session);
    }

    /**
     * Tạo phiên phỏng vấn lại từ một phiên đã hoàn thành.
     * Sao chép bộ câu hỏi cũ sang phiên mới nhưng không sao chép câu trả lời.
     */
    @Override
    @Transactional
    public InterviewSessionResponse replayInterviewSession(UUID candidateId, UUID sourceSessionId) {
        InterviewSession source = sessionRepository.findByIdAndCandidateId(sourceSessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND,
                        "Không tìm thấy phiên phỏng vấn với ID: " + sourceSessionId));

        if (source.getStatus() != InterviewStatus.COMPLETED) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Chỉ có thể phỏng vấn lại phiên đã hoàn thành");
        }

        List<InterviewQuestion> sourceQuestions = questionRepository
                .findActiveBySessionIdOrderByOrderIndexAsc(sourceSessionId);
        if (sourceQuestions == null || sourceQuestions.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Phiên phỏng vấn cũ không có câu hỏi để luyện lại");
        }

        InterviewSession replay = InterviewSession.builder()
                .candidateId(source.getCandidateId())
                .cvId(source.getCvId())
                .mode(source.getMode())
                .type(source.getType())
                .position(source.getPosition())
                .level(source.getLevel())
                .topic(source.getTopic())
                .durationMinutes(source.getDurationMinutes())
                .activeModules(source.getActiveModules())
                .unassessedCompetencies(source.getUnassessedCompetencies())
                .status(InterviewStatus.IN_PROGRESS)
                .currentStage(stateMachine != null
                        ? stateMachine.determineStageByQuestionType(sourceQuestions.get(0).getQuestionType())
                        : InterviewStage.GREETING)
                .currentQuestionIndex(0)
                .startedAt(Instant.now())
                .fixedQuestions(true)
                .sourceSessionId(source.getId())
                .build();
        InterviewSession savedReplay = sessionRepository.save(replay);

        // Sao chép nguyên vẹn câu hỏi chính; không chép câu trả lời cũ và không
        // pre-fetch câu reserve
        List<InterviewQuestion> clonedQuestions = sourceQuestions.stream()
                .map(q -> InterviewQuestion.builder()
                        .session(savedReplay)
                        .orderIndex(q.getOrderIndex())
                        .content(q.getContent())
                        .questionType(q.getQuestionType())
                        .module(q.getModule())
                        .competency(q.getCompetency())
                        .category(q.getCategory())
                        .difficultyLevel(q.getDifficultyLevel())
                        .isFollowUp(Boolean.TRUE.equals(q.getIsFollowUp()))
                        .expectedKeywords(q.getExpectedKeywords())
                        .sampleAnswer(q.getSampleAnswer())
                        .rubric(q.getRubric())
                        .estimatedDurationMinutes(q.getEstimatedDurationMinutes())
                        .isReserve(false)
                        .parentQuestionId(null)
                        .build())
                .toList();
        List<InterviewQuestion> savedQuestions = questionRepository.saveAll(clonedQuestions);

        // Không thay instance collection để tránh lỗi Hibernate orphanRemoval
        savedReplay.getQuestions().clear();
        savedReplay.getQuestions().addAll(savedQuestions);

        log.info(">>> [Interview] Phỏng vấn lại phiên {} -> phiên mới {} với {} câu hỏi cố định",
                sourceSessionId, savedReplay.getId(), savedQuestions.size());

        return mapToSessionResponse(savedReplay);
    }

    /**
     * Lấy thông tin chi tiết của một phiên phỏng vấn theo ứng viên và mã phiên.
     */
    @Override
    @Transactional(readOnly = true)
    public InterviewSessionResponse getInterviewSession(UUID candidateId, UUID sessionId) {
        InterviewSession session = sessionRepository.findByIdAndCandidateIdWithQuestions(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND,
                        "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        return mapToSessionResponse(session);
    }

    /**
     * Tiếp nhận và xử lý câu trả lời của ứng viên.
     * Thực hiện chấm điểm, điều chỉnh độ khó câu hỏi tiếp theo,
     * cập nhật tiến trình và gửi kết quả qua SSE.
     */
    @Override
    @Transactional
    public InterviewAnswerResponse submitAnswer(UUID candidateId, UUID sessionId, SubmitAnswerRequest request) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND,
                        "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        // Chờ lần nộp đang xử lý của cùng câu hỏi (nếu có) hoàn tất trước khi kiểm tra
        // đã trả lời hay chưa
        questionRepository.lockById(request.getQuestionId());
        InterviewQuestion question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Không tìm thấy câu hỏi với ID: " + request.getQuestionId()));

        if (!question.getSession().getId().equals(sessionId)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi không thuộc về phiên phỏng vấn này");
        }

        // Câu đã trả lời: trả lại kết quả cũ, không chấm lại, không đổi tiến trình
        // phiên
        Optional<InterviewAnswer> existingAnswer = answerRepository.findByQuestionId(question.getId());
        if (existingAnswer.isPresent()) {
            return replayAnswer(existingAnswer.get(), question, request.getVoice());
        }

        if (session.getStatus() == InterviewStatus.COMPLETED || session.getStatus() == InterviewStatus.CANCELLED) {
            throw new BusinessException(ErrorCode.INTERVIEW_ALREADY_FINISHED);
        }

        // Câu dự phòng chỉ dùng để thay thế, không nhận câu trả lời trực tiếp
        if (Boolean.TRUE.equals(question.getIsReserve())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "Câu hỏi dự phòng không thể nhận câu trả lời");
        }
        // Chỉ nhận câu kế tiếp theo thứ tự FSM. Câu đang nộp đã biết là chưa trả lời nên không tra lại.
        List<InterviewQuestion> unansweredForOrder = questionRepository
                .findActiveBySessionIdOrderByOrderIndexAsc(sessionId).stream()
                .filter(q -> q.getId().equals(question.getId())
                        || answerRepository.findByQuestionId(q.getId()).isEmpty())
                .toList();
        InterviewQuestion expectedQuestion = pickNextQuestionByFsmOrder(unansweredForOrder);
        if (expectedQuestion != null && !expectedQuestion.getId().equals(question.getId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT,
                    "Câu hỏi này chưa đến lượt, vui lòng trả lời câu hỏi số "
                            + expectedQuestion.getOrderIndex() + " trước");
        }

        // Bỏ qua câu hỏi: không dùng nội dung gõ dở, không gọi AI chấm điểm, không sinh
        // follow-up
        boolean skipped = Boolean.TRUE.equals(request.getSkipped());

        // 1. Lưu câu trả lời của ứng viên
        InterviewAnswer answer = InterviewAnswer.builder().question(question).build();

        answer.setTranscriptText(skipped ? SKIPPED_ANSWER_TEXT : request.getAnswerText());
        answer.setDurationSeconds(request.getDurationSeconds() != null ? request.getDurationSeconds() : 0);

        // 1.1 Khởi tạo phản xạ đàm thoại chuyển tiếp ngữ cảnh tức thì (<100ms) để che
        // giấu độ trễ đánh giá LLM
        List<InterviewQuestion> allActiveEarly = questionRepository
                .findActiveBySessionIdOrderByOrderIndexAsc(sessionId);
        InterviewQuestion nextCandidateEarly = allActiveEarly.stream()
                .filter(q -> !q.getId().equals(question.getId()))
                .filter(q -> q.getOrderIndex() > question.getOrderIndex())
                .filter(q -> answerRepository.findByQuestionId(q.getId()).isEmpty())
                .findFirst()
                .orElse(null);

        boolean isSessionEndingEarly = (nextCandidateEarly == null);
        String transitionText = skipped
                ? (isSessionEndingEarly
                        ? "Không sao, chúng ta sẽ dừng phần hỏi đáp tại đây nhé."
                        : "Không sao, chúng ta chuyển sang câu hỏi tiếp theo nhé.")
                : (contextualTransitionService != null)
                        ? contextualTransitionService.generateTransition(
                                question,
                                nextCandidateEarly,
                                request.getAnswerText(),
                                session.getCurrentStage(),
                                isSessionEndingEarly)
                        : "Cảm ơn bạn. Chúng ta tiếp tục câu hỏi tiếp theo nhé.";

        String voiceParam = voiceParam(request.getVoice());
        String transitionAudioUrl = "/interviews/tts?text=" + URLEncoder.encode(transitionText, StandardCharsets.UTF_8)
                + voiceParam;

        // BẮT ĐẦU PHÁT LỜI ĐỆM NGAY LẬP TỨC (<100ms) để AI Devie bắt đầu cất giọng, che
        // giấu hoàn toàn độ trễ chấm điểm của LLM
        streamingService.broadcastTransition(sessionId, transitionText, transitionAudioUrl, question.getId());

        // 2. Tra cứu Đáp án chuẩn (Ground Truth - answer_detail & code_examples) từ
        // Ngân hàng câu hỏi (chỉ áp dụng cho câu hỏi chuyên môn/tình huống/hành vi, bỏ
        // qua GREETING/WARM_UP/WRAP_UP)
        String groundTruthDetail = null;
        String groundTruthCode = null;
        QuestionType qType = question.getQuestionType();
        boolean skipBankLookup = (qType == QuestionType.GREETING
                || qType == QuestionType.WARM_UP
                || qType == QuestionType.WRAP_UP);

        if (!skipped && !skipBankLookup && questionBankRepository != null) {
            try {
                String qContent = question.getContent() != null ? question.getContent().trim() : "";
                String category = stripDifficultySuffix(question.getCategory());

                // 2.1 Ưu tiên 1: So khớp chính xác câu hỏi trong Ngân hàng câu hỏi (lấy đúng
                // answer_detail của chính câu đó)
                Optional<InterviewQuestionBank> exactMatch = questionBankRepository
                        .findFirstByQuestionTrimmed(qContent);

                if (exactMatch.isPresent() && exactMatch.get().getAnswerDetail() != null
                        && !exactMatch.get().getAnswerDetail().isBlank()) {
                    groundTruthDetail = exactMatch.get().getAnswerDetail();
                    groundTruthCode = exactMatch.get().getCodeExamples();
                } else if (!isUsableAnswerKey(question.getSampleAnswer()) && questionBankService != null) {
                    // 2.2 Chỉ khi câu hỏi không có đáp án mẫu riêng (không phải câu tự sinh đã có
                    // sampleAnswer)
                    // mới tra cứu RAG (pgvector cosine >= 0.62) làm barem tham khảo
                    Optional<InterviewQuestionBank> ragMatched = questionBankService
                            .retrieveBestGroundTruthByRag(session.getPosition(), qContent);
                    if (ragMatched.isPresent()) {
                        groundTruthDetail = ragMatched.get().getAnswerDetail();
                        groundTruthCode = ragMatched.get().getCodeExamples();
                    }
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] Lỗi tra cứu Ground Truth từ Question Bank: {}", e.getMessage());
            }
        }

        AnswerEvaluationResult evaluation;
        if (skipped) {
            // Câu bị bỏ qua: 0 điểm, không gọi LLM chấm điểm và không có follow-up
            evaluation = AnswerEvaluationResult.builder()
                    .score(0.0f)
                    .feedback(SKIPPED_ANSWER_FEEDBACK)
                    .hasFollowUp(false)
                    .build();
        } else {
            // Phát sự kiện SSE thông báo AI đang phân tích và đối soát câu trả lời
            streamingService.sendEvent(sessionId, "EVALUATING_ANSWER", Map.of(
                    "questionId", question.getId().toString(),
                    "status", "ANALYZING",
                    "message", "AI Devie đang lắng nghe & phân tích câu trả lời với Barem Ground Truth..."));

            // Barem dùng để chấm: ưu tiên đáp án trong ngân hàng câu hỏi, sau đó tới
            // sampleAnswer hợp lệ của chính câu hỏi. Chỉ khi cả hai đều thiếu, LLM mới
            // phải tự viết suggestedAnswer.
            String evalGroundTruth = groundTruthDetail;
            if ((evalGroundTruth == null || evalGroundTruth.isBlank())
                    && isUsableAnswerKey(question.getSampleAnswer())) {
                evalGroundTruth = question.getSampleAnswer();
            }

            // Chấm điểm tức thì & phát hiện Dynamic Follow-up có đối chiếu Đáp án chuẩn
            evaluation = aiEngine.evaluateAnswer(
                    session.getPosition(),
                    session.getLevel(),
                    question.getContent(),
                    request.getAnswerText(),
                    Boolean.TRUE.equals(question.getIsFollowUp()),
                    question.getExpectedKeywords(),
                    evalGroundTruth,
                    groundTruthCode);
        }

        // Lấy câu trả lời mẫu chuẩn xác từ database (cột answer_detail và code_examples
        // của interview_question_bank)
        String optimalAnswer = null;
        if (groundTruthDetail != null && !groundTruthDetail.isBlank()) {
            optimalAnswer = CodeExampleFormatter.renderAnswer(groundTruthDetail, question.getContent(),
                    groundTruthCode);
        } else if (isUsableAnswerKey(question.getSampleAnswer())) {
            optimalAnswer = question.getSampleAnswer();
        } else if (evaluation != null && isUsableAnswerKey(evaluation.getSuggestedAnswer())) {
            optimalAnswer = evaluation.getSuggestedAnswer();
            // Câu hỏi chưa có đáp án chuẩn: lưu ngược đáp án LLM vừa viết vào câu hỏi để
            // các lần dùng sau (viết lại STAR, xem lại phiên) không phải sinh lại.
            question.setSampleAnswer(optimalAnswer);
            try {
                questionRepository.save(question);
            } catch (Exception e) {
                log.warn(">>> [InterviewService] Không lưu được sampleAnswer cho câu hỏi {}: {}",
                        question.getId(), e.getMessage());
            }
        } else {
            optimalAnswer = lookupSampleAnswer(question);
        }

        answer.setScore(evaluation.getScore());
        answer.setFeedback(evaluation.getFeedback());
        answer.setSuggestedAnswer(optimalAnswer);
        answer = answerRepository.save(answer);

        boolean upgradedToHarderTech = false;

        // 3. Thích ứng độ khó câu kỹ thuật tiếp theo: >= 85đ nâng lên câu khó hơn, <
        // 70đ hạ đúng một bậc
        // Luôn hỏi đúng 5 câu về tech, không chèn thêm câu hỏi phụ làm nở số lượng câu
        // hỏi
        // Phiên phỏng vấn lại (fixed replay) giữ nguyên bộ câu hỏi đã sao chép, không
        // nâng/hạ độ khó
        // Câu bị bỏ qua không có điểm thật nên không dùng để nâng/hạ độ khó
        if (!skipped && !session.isFixedQuestions()
                && question.getQuestionType() == QuestionType.TECHNICAL && evaluation.getScore() != null) {
            float ansScore = evaluation.getScore();
            List<InterviewQuestion> allQuestions = questionRepository
                    .findActiveBySessionIdOrderByOrderIndexAsc(sessionId);

            // Tìm câu hỏi kỹ thuật chưa trả lời tiếp theo trong phiên
            InterviewQuestion nextTechQuestion = allQuestions.stream()
                    .filter(q -> q.getQuestionType() == QuestionType.TECHNICAL)
                    .filter(q -> q.getOrderIndex() > question.getOrderIndex())
                    .filter(q -> answerRepository.findByQuestionId(q.getId()).isEmpty())
                    .findFirst()
                    .orElse(null);

            if (nextTechQuestion != null) {
                // Câu đã dùng gồm cả câu chính lẫn câu đang giữ làm reserve cho câu khác,
                // để tìm on-demand không bốc trùng một câu sẽ còn được swap vào sau đó
                Set<String> usedQuestions = Stream.concat(
                        allQuestions.stream(),
                        questionRepository.findBySessionIdOrderByOrderIndexAsc(sessionId).stream())
                        .map(InterviewQuestion::getContent)
                        .collect(Collectors.toSet());

                TargetLevel sessionTargetLevel = TargetLevel.fromSessionLevel(session.getLevel());
                // Nguồn dữ liệu chính là difficultyLevel của câu hỏi; không đọc hậu tố trong
                // category.
                // Câu cũ chưa có difficultyLevel (null) được giữ nguyên, không suy đoán.
                DifficultyLevel currentDiff = nextTechQuestion.getDifficultyLevel();
                String baseCategory = stripDifficultySuffix(nextTechQuestion.getCategory());
                InterviewModule nextModule = InterviewModule.fromString(nextTechQuestion.getModule());

                if (ansScore >= 85.0f) {
                    // Trả lời điểm cao (>= 85đ): chỉ thay bằng câu KHÓ HƠN HẲN câu hiện tại, không
                    // vượt trần cấp bậc
                    List<DifficultyLevel> harder = harderDifficultiesFor(currentDiff, sessionTargetLevel);
                    if (harder.isEmpty()) {
                        log.info(
                                ">>> [InterviewService] Giữ nguyên câu #{}: độ khó {} đã ở trần của {} hoặc chưa xác định",
                                nextTechQuestion.getOrderIndex(), currentDiff, sessionTargetLevel);
                    } else {
                        // Ưu tiên reserve đã pre-fetch đúng cho câu đích (không mượn reserve của câu
                        // khác)
                        List<InterviewQuestion> reservePool = questionRepository
                                .findReserveBySessionIdAndCategory(sessionId, baseCategory);
                        InterviewQuestion reserveQ = reservePool.stream()
                                .filter(r -> r.getParentQuestionId() != null
                                        ? r.getParentQuestionId().equals(nextTechQuestion.getId())
                                        : Objects.equals(r.getOrderIndex(), nextTechQuestion.getOrderIndex()))
                                .filter(r -> isHarderReplacement(r.getDifficultyLevel(), currentDiff,
                                        sessionTargetLevel))
                                .findFirst()
                                .orElse(null);

                        DifficultyLevel adaptedDiff = null;
                        if (reserveQ != null) {
                            adaptedDiff = reserveQ.getDifficultyLevel();
                            log.info(">>> [InterviewService] Swap (pre-fetched) câu #{} từ {} lên {}: {}",
                                    nextTechQuestion.getOrderIndex(), currentDiff, adaptedDiff, reserveQ.getContent());
                            nextTechQuestion.setContent(reserveQ.getContent());
                            nextTechQuestion.setCategory(reserveQ.getCategory());
                            nextTechQuestion.setDifficultyLevel(adaptedDiff);
                            nextTechQuestion.setSampleAnswer(reserveQ.getSampleAnswer());
                            nextTechQuestion.setExpectedKeywords(reserveQ.getExpectedKeywords());
                            questionRepository.save(nextTechQuestion);
                            // Xóa câu reserve đã dùng (tránh dùng lại)
                            questionRepository.delete(reserveQ);
                        } else if (questionBankService != null) {
                            // Fallback: tìm on-demand từ Question Bank, đúng cấp bậc & chỉ các độ khó cao
                            // hơn
                            InterviewQuestionBank replacement = findUnseenReplacement(
                                    session.getPosition(), sessionTargetLevel, harder, nextModule,
                                    baseCategory, nextTechQuestion.getExpectedKeywords(), usedQuestions,
                                    recentQuestionContents(candidateId, sessionId));
                            if (replacement != null
                                    && isHarderReplacement(replacement.getDifficultyLevel(), currentDiff,
                                            sessionTargetLevel)) {
                                adaptedDiff = replacement.getDifficultyLevel();
                                log.info(">>> [InterviewService] Fallback on-demand: Nâng câu #{} từ {} lên {}: {}",
                                        nextTechQuestion.getOrderIndex(), currentDiff, adaptedDiff,
                                        replacement.getQuestion());
                                applyBankReplacement(nextTechQuestion, replacement, baseCategory);
                            }
                        }

                        if (adaptedDiff != null) {
                            upgradedToHarderTech = true;
                            streamingService.sendEvent(sessionId, "QUESTION_ADAPTED", Map.of(
                                    "questionId", nextTechQuestion.getId().toString(),
                                    "orderIndex", nextTechQuestion.getOrderIndex(),
                                    "newContent", displayContent(nextTechQuestion),
                                    "level", adaptedDiff.getLegacyLabel(),
                                    "message",
                                    "Ứng viên trả lời xuất sắc (>=85đ). Câu hỏi tiếp theo được nâng lên độ khó "
                                            + adaptedDiff.getLabel() + "."));
                        } else {
                            // Không có câu khó hơn phù hợp: giữ nguyên câu hiện tại, không báo nâng độ khó
                            log.info(
                                    ">>> [InterviewService] Không tìm được câu khó hơn cho câu #{}, giữ nguyên câu hiện tại",
                                    nextTechQuestion.getOrderIndex());
                        }
                    }
                } else if (ansScore < 70.0f) {
                    // Trả lời dưới 70đ: hạ đúng một bậc độ khó (ADVANCED -> INTERMEDIATE -> BASIC),
                    // không thấp hơn BASIC
                    DifficultyLevel lowerDiff = currentDiff != null ? currentDiff.oneLevelLower() : null;
                    if (lowerDiff != null && questionBankService != null) {
                        InterviewQuestionBank lowerReplacement = findUnseenReplacement(
                                session.getPosition(), sessionTargetLevel, List.of(lowerDiff), nextModule,
                                baseCategory, nextTechQuestion.getExpectedKeywords(), usedQuestions,
                                recentQuestionContents(candidateId, sessionId));
                        if (lowerReplacement != null && lowerReplacement.getDifficultyLevel() == lowerDiff) {
                            log.info(">>> [InterviewService] Hạ câu hỏi #{} từ {} về {}: {}",
                                    nextTechQuestion.getOrderIndex(), currentDiff, lowerDiff,
                                    lowerReplacement.getQuestion());
                            applyBankReplacement(nextTechQuestion, lowerReplacement, baseCategory);
                        }
                    }
                }
            }
        }

        // 4. Cập nhật máy trạng thái FSM và kiểm tra tiến trình 5 giai đoạn phỏng vấn
        int updatedIndex = session.getCurrentQuestionIndex() + 1;
        session.setCurrentQuestionIndex(updatedIndex);

        // Không ghi đè session.getQuestions() bằng danh sách câu chính: collection này
        // bật orphanRemoval,
        // bỏ câu reserve ra khỏi collection sẽ khiến Hibernate xóa chúng khỏi CSDL.
        List<InterviewQuestion> currentQuestions = questionRepository
                .findActiveBySessionIdOrderByOrderIndexAsc(sessionId);

        List<InterviewQuestion> unansweredQuestions = currentQuestions.stream()
                .filter(q -> answerRepository.findByQuestionId(q.getId()).isEmpty())
                .toList();

        // Tìm câu hỏi chưa trả lời tiếp theo theo đúng thứ tự pha của FSM
        InterviewQuestion nextUnansweredQuestion = pickNextQuestionByFsmOrder(unansweredQuestions);
        boolean allQuestionsAnswered = (nextUnansweredQuestion == null);

        InterviewStage nextStage;
        if (allQuestionsAnswered) {
            nextStage = InterviewStage.COMPLETED;
            session.setCurrentStage(InterviewStage.COMPLETED);
            session.setStatus(InterviewStatus.COMPLETED);
            session.setEndedAt(Instant.now());
        } else if (upgradedToHarderTech && nextUnansweredQuestion.getQuestionType() == QuestionType.TECHNICAL) {
            // Chỉ chuyển sang FOLLOW_UP_DEEP_DIVE khi câu kỹ thuật trả lời tốt (>=85đ) và
            // được nâng lên câu khó hơn
            nextStage = InterviewStage.FOLLOW_UP_DEEP_DIVE;
            session.setCurrentStage(nextStage);
        } else {
            nextStage = stateMachine.determineStageByQuestionType(nextUnansweredQuestion.getQuestionType());
            session.setCurrentStage(nextStage);
        }

        sessionRepository.save(session);

        // 5. Broadcast tiến độ và nhận xét qua SSE
        int progress = stateMachine.calculateProgressPercentage(nextStage, updatedIndex, currentQuestions.size());
        String stageTitle = stateMachine.getStageTitle(nextStage);
        streamingService.broadcastStageChange(sessionId, nextStage, stageTitle, progress);

        streamingService.sendEvent(sessionId, "EVALUATION_DONE", Map.of(
                "questionId", question.getId().toString(),
                "score", answer.getScore() != null ? answer.getScore() : 0.0f,
                "feedback", Objects.requireNonNullElse(answer.getFeedback(), ""),
                "suggestedAnswer", Objects.requireNonNullElse(answer.getSuggestedAnswer(), ""),
                "skipped", skipped));

        String nextQuestionAudioUrl = null;
        InterviewQuestion nextQFinal = null;

        // Tự động phát sự kiện chuyển sang câu hỏi tiếp theo hoặc hoàn tất
        if (!allQuestionsAnswered) {
            nextQFinal = nextUnansweredQuestion;
            String nextContent = displayContent(nextQFinal);
            nextQuestionAudioUrl = questionAudioUrl(nextContent, voiceParam);
            streamingService.sendEvent(sessionId, "QUESTION_READY", Map.of(
                    "questionId", nextQFinal.getId().toString(),
                    "orderIndex", nextQFinal.getOrderIndex(),
                    "content", nextContent,
                    "type", nextQFinal.getQuestionType().name(),
                    "category", nextQFinal.getCategory() != null ? nextQFinal.getCategory() : "Chuyên môn",
                    "audioUrl", nextQuestionAudioUrl));
            try {
                streamingService.streamTypewriter(sessionId, "QUESTION_READY", nextContent);
            } catch (Exception streamEx) {
                log.debug(">>> Lỗi stream typewriter câu tiếp theo: {}", streamEx.getMessage());
            }
        } else {
            // Khi hỏi xong hết câu hỏi: Tự động hoàn tất và phát tín hiệu chuyển trang báo
            // cáo
            streamingService.sendEvent(sessionId, "SESSION_FINISHED", Map.of(
                    "sessionId", sessionId.toString(),
                    "message",
                    "Bạn đã hoàn thành tất cả các câu hỏi phỏng vấn! Đang chuyển đến trang báo cáo tổng kết..."));
            streamingService.sendEvent(sessionId, "INTERVIEW_COMPLETED", Map.of(
                    "sessionId", sessionId.toString(),
                    "message", "Phiên phỏng vấn đã hoàn tất thành công!"));
        }

        InterviewAnswerResponse answerResponse = mapToAnswerResponse(answer, question);
        if (answerResponse != null) {
            answerResponse.setTransitionText(transitionText);
            answerResponse.setTransitionAudioUrl(transitionAudioUrl);
            if (nextQFinal != null) {
                answerResponse.setNextQuestion(mapToQuestionResponse(nextQFinal));
                answerResponse.setNextQuestionAudioUrl(nextQuestionAudioUrl);
            }
        }
        return answerResponse;
    }

    /**
     * Kết quả của câu đã trả lời, kèm câu đầu tiên còn chưa trả lời để client đi
     * tiếp đúng chỗ.
     */
    private InterviewAnswerResponse replayAnswer(InterviewAnswer answer, InterviewQuestion question, String voice) {
        log.info(">>> [InterviewService] Câu hỏi #{} đã được trả lời, trả lại kết quả cũ", question.getOrderIndex());
        InterviewAnswerResponse response = mapToAnswerResponse(answer, question);
        questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(question.getSession().getId()).stream()
                .filter(q -> answerRepository.findByQuestionId(q.getId()).isEmpty())
                .findFirst()
                .ifPresent(next -> {
                    response.setNextQuestion(mapToQuestionResponse(next));
                    response.setNextQuestionAudioUrl(questionAudioUrl(displayContent(next), voiceParam(voice)));
                });
        return response;
    }

    private static String voiceParam(String voice) {
        return voice != null && !voice.isBlank()
                ? "&voice=" + URLEncoder.encode(voice.trim(), StandardCharsets.UTF_8)
                : "";
    }

    private static String questionAudioUrl(String content, String voiceParam) {
        return "/interviews/tts?text=" + URLEncoder.encode(content, StandardCharsets.UTF_8) + voiceParam;
    }

    @Override
    @Transactional
    public InterviewReportResponse finishInterview(UUID candidateId, UUID sessionId, FinishInterviewRequest request) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND,
                        "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        // Phiên đã hủy không được chấm điểm hay tạo báo cáo
        if (session.getStatus() == InterviewStatus.CANCELLED) {
            throw new BusinessException(ErrorCode.INTERVIEW_ALREADY_FINISHED,
                    "Phiên phỏng vấn đã bị hủy, không thể tạo báo cáo");
        }

        session.setStatus(InterviewStatus.COMPLETED);
        session.setCurrentStage(InterviewStage.COMPLETED);
        session.setEndedAt(Instant.now());
        sessionRepository.save(session);

        boolean isTextChat = session.getMode() == InterviewMode.TEXT_CHAT;
        float focusScore = isTextChat ? 0.0f
                : (request != null && request.getFocusScore() != null ? request.getFocusScore() : 100.0f);
        float attireScore = isTextChat ? 0.0f
                : (request != null && request.getAttireScore() != null ? request.getAttireScore() : 100.0f);

        // Tập hợp toàn bộ lịch sử câu hỏi & câu trả lời (chỉ tính các câu chính thức,
        // không tính câu dự phòng reserve)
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

        // Tích hợp điểm chấm CV ATS vào phiên phỏng vấn (gửi trực tiếp sang module CV
        // để chấm)
        Float cvScore = null;
        String cvMatchDetails = null;
        if (session.getCvId() != null) {
            Optional<CvAnalysis> cvAnalysisOpt = cvAnalysisRepository
                    .findFirstByCvIdOrderByAnalyzedAtDesc(session.getCvId());

            // Nếu CV chưa từng được chấm qua module CV hoặc chưa có kết quả phân tích theo
            // JD
            if (cvAnalysisOpt.isEmpty()
                    || (cvAnalysisOpt.get().getJobDescription() == null && session.getTopic() != null)) {
                try {
                    log.info(">>> [Interview] Gửi CV ID {} sang module CV để chấm điểm ATS...", session.getCvId());
                    CvAnalysisResponse cvResponse = resumeService.evaluateResume(
                            candidateId,
                            session.getCvId(),
                            EvaluateCvRequest.builder()
                                    .targetPosition(
                                            session.getPosition() != null ? session.getPosition() : "Software Engineer")
                                    .targetLevel(session.getLevel() != null ? session.getLevel() : "FRESHER")
                                    .jobDescriptionText(session.getTopic())
                                    .build());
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
            }
        }

        // Đếm số câu hỏi thực sự đã được ứng viên trả lời
        long actualAnsweredCount = logs.stream()
                .filter(l -> l.getAnswerText() != null
                        && !l.getAnswerText().isBlank()
                        && !l.getAnswerText().equalsIgnoreCase("Chưa trả lời")
                        && !SKIPPED_ANSWER_TEXT.equals(l.getAnswerText())
                        && !l.getAnswerText().equalsIgnoreCase("Chưa nhận được câu trả lời từ ứng viên."))
                .count();

        InterviewReport report = reportRepository.findBySessionId(sessionId)
                .orElseGet(() -> InterviewReport.builder().session(session).build());

        if (actualAnsweredCount == 0) {
            report.setOverallScore(0.0f);
            report.setTechnicalScore(0.0f);
            report.setProblemSolvingScore(0.0f);
            report.setCommunicationScore(0.0f);
            report.setFocusScore(isTextChat ? 0.0f : focusScore);
            report.setAttireScore(isTextChat ? 0.0f : attireScore);
            report.setCvScore(cvScore);
            report.setCvMatchDetails(cvMatchDetails);
            report.setRecommendation(HireRecommendation.NO_HIRE);
            report.setOverallSummary(
                    "Ứng viên chưa hoàn thành câu trả lời nào trong phiên phỏng vấn này nên chưa có dữ liệu thực tế để đánh giá năng lực.");
            report.setStrengths("[]");
            report.setWeaknesses("[]");
            report.setTechnicalDetails(
                    writeJsonString(List.of("Chưa có câu trả lời thực tế cho nhóm câu hỏi chuyên môn.")));
            report.setTechnicalTip(
                    "Hãy hoàn thành các câu hỏi chuyên môn trong buổi phỏng vấn tiếp theo để nhận đánh giá chính xác.");
            report.setProblemSolvingDetails(
                    writeJsonString(List.of("Chưa có câu trả lời thực tế cho nhóm câu hỏi giải quyết vấn đề.")));
            report.setProblemSolvingTip("Hãy trình bày hướng phân tích từng bước khi gặp câu hỏi tình huống.");
            report.setCommunicationDetails(
                    writeJsonString(List.of("Chưa có câu trả lời thực tế để đánh giá khả năng diễn đạt.")));
            report.setCommunicationTip(
                    "Trả lời đầy đủ các câu hỏi theo cấu trúc rõ ràng (STAR) để hệ thống ghi nhận điểm giao tiếp.");
            report.setFocusDetails("[]");
            report.setFocusTip(null);
            report.setAttireDetails("[]");
            report.setAttireTip(null);
            report.setUnassessedCompetencies(session.getUnassessedCompetencies());

            report = reportRepository.save(report);
            streamingService.completeStream(sessionId);
            return mapToReportResponse(report);
        }

        // Gọi AI Engine tổng hợp báo cáo STAR Report khi có dữ liệu câu trả lời thật
        InterviewReportResult reportResult = aiEngine.generateFinalReport(
                session.getPosition(),
                session.getLevel(),
                logs,
                focusScore,
                attireScore);

        float techScore = reportResult.getTechnicalScore() != null ? reportResult.getTechnicalScore() : 0.0f;
        float probScore = reportResult.getProblemSolvingScore() != null ? reportResult.getProblemSolvingScore() : 0.0f;
        float commScore = reportResult.getCommunicationScore() != null ? reportResult.getCommunicationScore() : 0.0f;

        // Tính điểm tổng thể có trọng số tích hợp đầy đủ các trụ cột năng lực trong
        // buổi phỏng vấn (100% năng lực phỏng vấn)
        // Lưu ý: CV được sử dụng làm bối cảnh tham chiếu / sinh câu hỏi cá nhân hóa,
        // không cộng gộp làm sai lệch điểm thể hiện trực tiếp.
        float finalOverallScore;
        if (isTextChat) {
            // Chế độ Chat: Chuyên môn (50%), Giải quyết vấn đề (30%), Giao tiếp & Lập luận
            // STAR (20%)
            finalOverallScore = techScore * 0.50f + probScore * 0.30f + commScore * 0.20f;
            finalOverallScore = Math.round(finalOverallScore * 10.0f) / 10.0f;
        } else {
            // Chế độ Video: Chuyên môn (45%), Giải quyết vấn đề (25%), Giao tiếp & Lập luận
            // STAR (15%), Focus (7.5%), Attire (7.5%)
            finalOverallScore = techScore * 0.45f + probScore * 0.25f + commScore * 0.15f + (focusScore * 0.075f)
                    + (attireScore * 0.075f);
            finalOverallScore = Math.round(finalOverallScore * 10.0f) / 10.0f;
        }

        String finalRecommendation;
        if (techScore < 35.0f || finalOverallScore < 45.0f) {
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
        report.setFocusScore(focusScore);
        report.setAttireScore(attireScore);
        report.setCvScore(cvScore);
        report.setCvMatchDetails(cvMatchDetails);
        report.setRecommendation(parseRecommendation(finalRecommendation));
        report.setOverallSummary(reportResult.getOverallSummary());
        report.setStrengths(writeJsonString(reportResult.getStrengths()));
        report.setWeaknesses(writeJsonString(reportResult.getWeaknesses()));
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
        report.setUnassessedCompetencies(session.getUnassessedCompetencies());

        report = reportRepository.save(report);

        // Đóng luồng kết nối SSE
        streamingService.completeStream(sessionId);

        return mapToReportResponse(report);
    }

    @Override
    @Transactional
    public void cancelInterview(UUID candidateId, UUID sessionId) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND,
                        "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        if (session.getStatus() == InterviewStatus.COMPLETED) {
            throw new BusinessException(ErrorCode.INTERVIEW_ALREADY_FINISHED,
                    "Phiên phỏng vấn đã hoàn thành, không thể hủy");
        }

        if (session.getStatus() != InterviewStatus.CANCELLED) {
            // Chỉ đổi trạng thái: không chấm điểm và không tạo InterviewReport
            session.setStatus(InterviewStatus.CANCELLED);
            session.setEndedAt(Instant.now());
            sessionRepository.save(session);
            log.info(">>> [Interview] Ứng viên {} đã hủy phiên phỏng vấn {}", candidateId, sessionId);
        }

        // Đóng kết nối SSE (nếu còn mở) để không treo luồng
        try {
            streamingService.completeStream(sessionId);
        } catch (Exception ex) {
            log.debug(">>> [Interview] Lỗi đóng SSE khi hủy phiên {}: {}", sessionId, ex.getMessage());
        }
    }

    @Override
    @Transactional
    public InterviewReportResponse getInterviewReport(UUID candidateId, UUID sessionId) {
        sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.INTERVIEW_SESSION_NOT_FOUND,
                        "Không tìm thấy phiên phỏng vấn với ID: " + sessionId));

        InterviewReport report = reportRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,
                        "Chưa có báo cáo đánh giá cho phiên phỏng vấn ID: " + sessionId));

        // Tự động kiểm tra và đồng bộ kết quả chấm từ module CV nếu phiên có đính kèm
        // CV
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
                                    .targetPosition(report.getSession().getPosition() != null
                                            ? report.getSession().getPosition()
                                            : "Software Engineer")
                                    .targetLevel(report.getSession().getLevel() != null ? report.getSession().getLevel()
                                            : "FRESHER")
                                    .jobDescriptionText(report.getSession().getTopic())
                                    .build());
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
        // Phiên đã hủy không hiển thị trong lịch sử ứng viên
        List<InterviewSession> sessions = withoutCancelled(
                sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId));
        if (sessions.isEmpty()) {
            return Collections.emptyList();
        }

        List<UUID> sessionIds = sessions.stream().map(InterviewSession::getId).toList();

        // 1. Batch query: Lấy điểm overallScore từ interview_reports trong 1 câu SQL
        // gom
        Map<UUID, Float> scoreMap = new HashMap<>();
        try {
            scoreMap = reportRepository.findBySessionIdIn(sessionIds).stream()
                    .filter(r -> r.getSession() != null && r.getOverallScore() != null)
                    .collect(Collectors.toMap(
                            r -> r.getSession().getId(),
                            InterviewReport::getOverallScore,
                            (existing, replacement) -> existing));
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

        // 3. Map nhanh các phiên phỏng vấn với độ trễ 0ms (không kéo chi tiết câu
        // hỏi/câu trả lời)
        Map<UUID, Float> finalScoreMap = scoreMap;
        return sessions.stream().map(s -> {
            int total = questionCountMap.getOrDefault(s.getId(), 0);
            int progress = stateMachine.calculateProgressPercentage(s.getCurrentStage(), s.getCurrentQuestionIndex(),
                    total);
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
    public InterviewProgressionResponse getProgressionAnalytics(UUID candidateId, String position) {
        List<InterviewSession> allSessions = withoutCancelled(
                sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId));
        String filterPos = (position != null && !position.isBlank() && !"ALL".equalsIgnoreCase(position.trim()))
                ? position.trim()
                : null;

        if (allSessions.isEmpty()) {
            return InterviewProgressionResponse.builder()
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

        // 2. Lọc phiên theo vị trí trước khi truy vấn report để tránh tải dư thừa báo
        // cáo của vị trí khác
        String normFilterPos = normalizePositionKey(filterPos);
        List<InterviewSession> positionFilteredSessions = allSessions.stream()
                .filter(s -> normFilterPos == null || normalizePositionKey(s.getPosition()).equals(normFilterPos))
                .toList();

        List<UUID> sessionIds = positionFilteredSessions.stream().map(InterviewSession::getId).toList();
        Map<UUID, InterviewReport> reportMap = Collections.emptyMap();
        if (!sessionIds.isEmpty()) {
            try {
                reportMap = reportRepository.findBySessionIdIn(sessionIds).stream()
                        .filter(r -> r.getSession() != null)
                        .collect(Collectors.toMap(
                                r -> r.getSession().getId(),
                                r -> r,
                                (existing, replacement) -> existing));
            } catch (Exception e) {
                log.warn(">>> [Interview] Lỗi query report cho progression analytics: {}", e.getMessage());
            }
        }

        // 3. Sắp xếp theo thứ tự thời gian tăng dần (từ phiên đầu tiên đến phiên mới
        // nhất)
        Map<UUID, InterviewReport> finalReportMap = reportMap;
        List<InterviewSession> matchedSessions = positionFilteredSessions.stream()
                .filter(s -> s.getStatus() == InterviewStatus.COMPLETED || finalReportMap.containsKey(s.getId()))
                .sorted(Comparator.comparing(InterviewSession::getCreatedAt,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();

        if (matchedSessions.isEmpty()) {
            return InterviewProgressionResponse.builder()
                    .selectedPosition(filterPos != null ? filterPos : "ALL")
                    .availablePositions(availablePositions)
                    .totalSessions(0)
                    .timeline(Collections.emptyList())
                    .resolvedWeaknesses(Collections.emptyList())
                    .persistentStrengths(Collections.emptyList())
                    .build();
        }

        // Ưu tiên tính toán trên các phiên có dữ liệu câu trả lời thật (overallScore >
        // 0), tránh phiên trắng (0 câu trả lời) làm sai lệch thống kê
        List<InterviewSession> realEvaluatedSessions = matchedSessions.stream()
                .filter(s -> {
                    InterviewReport r = finalReportMap.get(s.getId());
                    return r != null && r.getOverallScore() != null && r.getOverallScore() > 0.0f;
                })
                .toList();

        List<InterviewSession> sessionsForStats = !realEvaluatedSessions.isEmpty() ? realEvaluatedSessions
                : matchedSessions;

        List<InterviewProgressionResponse.SessionTimelinePoint> timeline = new ArrayList<>();
        double totalOverall = 0.0;
        double highest = 0.0;
        int hireCount = 0;
        int validReportCount = 0;

        List<InterviewReport> reportsChronological = new ArrayList<>();

        for (int i = 0; i < sessionsForStats.size(); i++) {
            InterviewSession s = sessionsForStats.get(i);
            InterviewReport r = finalReportMap.get(s.getId());

            Float overall = r != null ? r.getOverallScore() : null;
            Float tech = r != null ? r.getTechnicalScore() : null;
            Float problem = r != null ? r.getProblemSolvingScore() : null;
            Float comm = r != null ? r.getCommunicationScore() : null;
            String rec = r != null && r.getRecommendation() != null ? r.getRecommendation().name() : "NO_HIRE";

            if (overall != null) {
                totalOverall += overall;
                if (overall > highest)
                    highest = overall;
                validReportCount++;
                reportsChronological.add(r);
                if (r.getRecommendation() == HireRecommendation.HIRE
                        || r.getRecommendation() == HireRecommendation.STRONG_HIRE) {
                    hireCount++;
                }
            }

            timeline.add(InterviewProgressionResponse.SessionTimelinePoint.builder()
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
                    .recommendation(rec)
                    .build());
        }

        Double avgScore = validReportCount > 0 ? Math.round((totalOverall / validReportCount) * 10.0) / 10.0 : 0.0;
        Double highestScore = Math.round(highest * 10.0) / 10.0;

        Double firstScore = null;
        Double latestScore = null;

        if (!reportsChronological.isEmpty()) {
            firstScore = (double) Math.round(reportsChronological.get(0).getOverallScore() * 10.0) / 10.0;
            latestScore = (double) Math
                    .round(reportsChronological.get(reportsChronological.size() - 1).getOverallScore() * 10.0) / 10.0;
        }

        Double hireRate = validReportCount > 0
                ? Math.round(((double) hireCount / validReportCount * 100.0) * 10.0) / 10.0
                : 0.0;

        // Radar 5 tiêu chí chuẩn: Chuyên môn, Giải quyết vấn đề, Giao tiếp, Độ tập
        // trung, Tác phong
        Map<String, Double> radarFirst = new LinkedHashMap<>();
        Map<String, Double> radarLatest = new LinkedHashMap<>();

        if (!reportsChronological.isEmpty()) {
            InterviewReport fRep = reportsChronological.get(0);
            radarFirst.put("technical", fRep.getTechnicalScore() != null ? (double) fRep.getTechnicalScore() : 0.0);
            radarFirst.put("problemSolving",
                    fRep.getProblemSolvingScore() != null ? (double) fRep.getProblemSolvingScore() : 0.0);
            radarFirst.put("communication",
                    fRep.getCommunicationScore() != null ? (double) fRep.getCommunicationScore() : 0.0);
            radarFirst.put("focus", fRep.getFocusScore() != null ? (double) fRep.getFocusScore() : 0.0);
            radarFirst.put("attire", fRep.getAttireScore() != null ? (double) fRep.getAttireScore() : 0.0);

            InterviewReport lRep = reportsChronological.get(reportsChronological.size() - 1);
            radarLatest.put("technical", lRep.getTechnicalScore() != null ? (double) lRep.getTechnicalScore() : 0.0);
            radarLatest.put("problemSolving",
                    lRep.getProblemSolvingScore() != null ? (double) lRep.getProblemSolvingScore() : 0.0);
            radarLatest.put("communication",
                    lRep.getCommunicationScore() != null ? (double) lRep.getCommunicationScore() : 0.0);
            radarLatest.put("focus", lRep.getFocusScore() != null ? (double) lRep.getFocusScore() : 0.0);
            radarLatest.put("attire", lRep.getAttireScore() != null ? (double) lRep.getAttireScore() : 0.0);
        }

        // Tính toán Kỹ năng đã khắc phục chỉ trong phạm vi tối đa 5 buổi hợp lệ gần
        // nhất
        List<InterviewReport> validEvaluatedReports = reportsChronological.stream()
                .filter(r -> r.getOverallScore() != null && r.getOverallScore() > 0.0f)
                .toList();

        int resolvedWindowSize = 5;
        List<InterviewReport> recentReportsWindow = validEvaluatedReports.size() > resolvedWindowSize
                ? validEvaluatedReports.subList(validEvaluatedReports.size() - resolvedWindowSize,
                        validEvaluatedReports.size())
                : validEvaluatedReports;

        List<String> resolvedWeaknesses = computeRealResolvedWeaknesses(recentReportsWindow, highest);
        List<String> persistentStrengths = new ArrayList<>();

        if (!validEvaluatedReports.isEmpty()) {
            InterviewReport lRep = validEvaluatedReports.get(validEvaluatedReports.size() - 1);
            readJsonList(lRep.getStrengths()).stream()
                    .filter(str -> !isNonSkillOrEmptyDiagnostic(str))
                    .limit(5)
                    .forEach(persistentStrengths::add);
        }

        return InterviewProgressionResponse.builder()
                .selectedPosition(filterPos != null ? filterPos : "ALL")
                .availablePositions(availablePositions)
                .totalSessions(sessionsForStats.size())
                .averageScore(avgScore)
                .highestScore(highestScore)
                .latestScore(latestScore)
                .firstScore(firstScore)
                .hireRatePercentage(hireRate)
                .radarFirstSession(radarFirst)
                .radarLatestSession(radarLatest)
                .timeline(timeline)
                .resolvedWeaknesses(resolvedWeaknesses.stream().limit(4).toList())
                .persistentStrengths(persistentStrengths)
                .build();
    }

    private String normalizePositionKey(String pos) {
        if (pos == null || pos.isBlank())
            return null;
        return pos.trim().toUpperCase().replaceAll("[\\s\\-/]+", "_");
    }

    private List<String> computeRealResolvedWeaknesses(List<InterviewReport> validReports, double highestRawScore) {
        if (validReports == null || validReports.size() < 2) {
            return Collections.emptyList();
        }

        double scale = (highestRawScore > 0.0 && highestRawScore <= 10.0) ? 10.0 : 1.0;
        InterviewReport latestRep = validReports.get(validReports.size() - 1);
        double latestOverall100 = latestRep.getOverallScore() != null ? latestRep.getOverallScore() * scale : 0.0;

        // Nếu phiên gần nhất chưa đạt mức trung bình khá (>= 50/100) thì không thể coi
        // là đã khắc phục kỹ năng
        if (latestOverall100 < 50.0) {
            return Collections.emptyList();
        }

        List<String> resolved = new ArrayList<>();
        Set<String> seenNormalized = new HashSet<>();

        // 1. Đối chiếu trực tiếp điểm số từng chủ đề câu hỏi thật (InterviewAnswer +
        // InterviewQuestion) qua các buổi
        Set<String> latestStrongTopicTokens = new HashSet<>();
        UUID latestSessionId = latestRep.getSession() != null ? latestRep.getSession().getId() : null;
        List<UUID> validSessionIds = validReports.stream()
                .map(InterviewReport::getSession)
                .filter(Objects::nonNull)
                .map(InterviewSession::getId)
                .filter(Objects::nonNull)
                .toList();

        if (answerRepository != null && latestSessionId != null && validSessionIds.size() >= 2) {
            try {
                List<InterviewAnswer> allAnswers = answerRepository.findActiveWithQuestionBySessionIds(validSessionIds);
                Map<String, List<Double>> pastTopicScores = new LinkedHashMap<>();
                Map<String, List<Double>> latestTopicScores = new LinkedHashMap<>();
                Map<String, String> topicDisplayNames = new LinkedHashMap<>();

                for (InterviewAnswer ans : allAnswers) {
                    if (ans.getScore() == null || ans.getQuestion() == null || ans.getQuestion().getSession() == null)
                        continue;
                    String transcript = ans.getTranscriptText();
                    if (transcript == null || transcript.isBlank()
                            || transcript.equalsIgnoreCase("Chưa trả lời")
                            || transcript.equalsIgnoreCase("Chưa nhận được câu trả lời từ ứng viên.")) {
                        continue;
                    }
                    InterviewQuestion q = ans.getQuestion();
                    if (q.getQuestionType() == QuestionType.WARM_UP)
                        continue;

                    String rawTopic = extractCleanQuestionTopic(q);
                    if (rawTopic == null)
                        continue;
                    String topicKey = rawTopic.toLowerCase();
                    topicDisplayNames.putIfAbsent(topicKey, rawTopic);

                    double score100 = ans.getScore() <= 10.0f && scale == 10.0 ? ans.getScore() * 10.0 : ans.getScore();
                    if (latestSessionId.equals(q.getSession().getId())) {
                        latestTopicScores.computeIfAbsent(topicKey, k -> new ArrayList<>()).add(score100);
                        if (score100 >= 70.0) {
                            latestStrongTopicTokens.addAll(extractTechnicalSkillTokens(rawTopic));
                        }
                    } else {
                        pastTopicScores.computeIfAbsent(topicKey, k -> new ArrayList<>()).add(score100);
                    }
                }

                for (Map.Entry<String, List<Double>> entry : latestTopicScores.entrySet()) {
                    String topicKey = entry.getKey();
                    List<Double> pastScores = pastTopicScores.get(topicKey);
                    if (pastScores == null || pastScores.isEmpty())
                        continue;

                    double pastAvg = pastScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
                    double latestAvg = entry.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0);

                    if (pastAvg < 60.0 && latestAvg >= 70.0 && (latestAvg - pastAvg) >= 15.0) {
                        String label = String.format("%s (tăng từ %.0f lên %.0f/100)", topicDisplayNames.get(topicKey),
                                pastAvg, latestAvg);
                        if (seenNormalized.add(topicKey)) {
                            resolved.add(label);
                        }
                    }
                }
            } catch (Exception e) {
                log.debug(">>> [Interview] Bỏ qua đối chiếu chi tiết câu trả lời progression: {}", e.getMessage());
            }
        }

        // 2. Đối chiếu có bằng chứng từ Điểm yếu buổi cũ -> Điểm mạnh thật sự ở buổi
        // gần nhất
        if (latestOverall100 >= 65.0) {
            List<String> latestWeaknesses = readJsonList(latestRep.getWeaknesses());
            List<String> latestStrengths = readJsonList(latestRep.getStrengths());

            Set<String> latestWeakTokens = new HashSet<>();
            for (String lw : latestWeaknesses) {
                latestWeakTokens.addAll(extractTechnicalSkillTokens(lw));
            }

            Set<String> latestStrongTokens = new HashSet<>(latestStrongTopicTokens);
            for (String ls : latestStrengths) {
                if (!isNonSkillOrEmptyDiagnostic(ls)) {
                    latestStrongTokens.addAll(extractTechnicalSkillTokens(ls));
                }
            }

            for (int i = 0; i < validReports.size() - 1; i++) {
                InterviewReport pastRep = validReports.get(i);
                double pastOverall100 = pastRep.getOverallScore() != null ? pastRep.getOverallScore() * scale : 0.0;
                if (latestOverall100 <= pastOverall100)
                    continue;

                for (String pw : readJsonList(pastRep.getWeaknesses())) {
                    if (isNonSkillOrEmptyDiagnostic(pw))
                        continue;

                    Set<String> pwTokens = extractTechnicalSkillTokens(pw);
                    if (pwTokens.isEmpty())
                        continue;

                    boolean stillWeak = latestWeaknesses.stream()
                            .anyMatch(lw -> lw != null && (lw.toLowerCase().contains(pw.toLowerCase())
                                    || pw.toLowerCase().contains(lw.toLowerCase())))
                            || pwTokens.stream().anyMatch(latestWeakTokens::contains);

                    boolean provenStrongNow = pwTokens.stream().anyMatch(latestStrongTokens::contains);

                    if (!stillWeak && provenStrongNow) {
                        String formattedSkill = formatResolvedSkillLabel(pw);
                        String normKey = formattedSkill.toLowerCase();
                        if (seenNormalized.add(normKey)) {
                            resolved.add(formattedSkill);
                        }
                    }
                }
            }
        }

        // 3. Đối chiếu sự cải thiện thực tế của điểm từng trụ cột năng lực (từ yếu < 60
        // lên khá giỏi >= 70, tăng tối thiểu 15đ)
        addResolvedPillarIfImproved(resolved, seenNormalized, "Kiến thức chuyên môn",
                validReports, latestRep, InterviewReport::getTechnicalScore, scale);
        addResolvedPillarIfImproved(resolved, seenNormalized, "Giải quyết vấn đề",
                validReports, latestRep, InterviewReport::getProblemSolvingScore, scale);
        addResolvedPillarIfImproved(resolved, seenNormalized, "Giao tiếp & Lập luận",
                validReports, latestRep, InterviewReport::getCommunicationScore, scale);

        return resolved;
    }

    private void addResolvedPillarIfImproved(
            List<String> resolved,
            Set<String> seenNormalized,
            String pillarName,
            List<InterviewReport> validReports,
            InterviewReport latestRep,
            java.util.function.Function<InterviewReport, Float> getter,
            double scale) {
        Float latestRaw = getter.apply(latestRep);
        if (latestRaw == null)
            return;
        double latest100 = latestRaw * scale;
        if (latest100 < 70.0)
            return;

        Double lowestPastWeak100 = null;
        for (int i = 0; i < validReports.size() - 1; i++) {
            Float pastRaw = getter.apply(validReports.get(i));
            if (pastRaw != null && pastRaw > 0.0f) {
                double p100 = pastRaw * scale;
                if (p100 < 60.0 && (lowestPastWeak100 == null || p100 < lowestPastWeak100)) {
                    lowestPastWeak100 = p100;
                }
            }
        }

        if (lowestPastWeak100 != null && (latest100 - lowestPastWeak100) >= 15.0) {
            String key = pillarName.toLowerCase();
            if (seenNormalized.add(key)) {
                resolved.add(String.format("%s (tăng từ %.0f lên %.0f/100)", pillarName, lowestPastWeak100, latest100));
            }
        }
    }

    private String extractCleanQuestionTopic(InterviewQuestion q) {
        String cat = q.getCategory();
        if (cat != null && !cat.isBlank()) {
            String cleaned = cat.replaceAll("\\s*\\((?i)(cơ bản|trung bình|nâng cao|dễ|khó)\\)\\s*", "").trim();
            String upper = cleaned.toUpperCase();
            if (!cleaned.isBlank()
                    && !upper.equals("TECHNICAL")
                    && !upper.equals("SITUATIONAL")
                    && !upper.equals("BEHAVIORAL")
                    && !upper.equals("WARM_UP")
                    && !upper.equals("CHUYÊN MÔN")
                    && !upper.equals("GIỚI THIỆU")
                    && !upper.equals("GIỚI THIỆU BẢN THÂN")
                    && !upper.equals("FUNDAMENTALS")
                    && !upper.equals("PROBLEM_SOLVING")) {
                return cleaned;
            }
        }
        if (q.getCompetency() != null && !q.getCompetency().isBlank() && q.getCompetency().length() <= 60) {
            return q.getCompetency().trim();
        }
        return null;
    }

    private boolean isNonSkillOrEmptyDiagnostic(String text) {
        if (text == null || text.isBlank())
            return true;
        String trimmed = text.trim();
        if (trimmed.length() > 95)
            return true;
        String lower = trimmed.toLowerCase();
        return lower.contains("chưa trả lời")
                || lower.contains("chưa hoàn thành")
                || lower.contains("thiếu dữ liệu")
                || lower.contains("không có dữ liệu")
                || lower.contains("chưa có dữ liệu")
                || lower.contains("ở trạng thái")
                || lower.contains("trong lịch sử")
                || lower.contains("đình chỉ")
                || lower.contains("vi phạm")
                || lower.contains("thiếu hụt kiến thức kỹ thuật trọng tâm")
                || lower.contains("chưa trả lời được các câu hỏi")
                || lower.contains("cần đào sâu hơn các trường hợp nâng cao")
                || lower.contains("cần đào sâu hơn về tối ưu hiệu năng")
                || lower.contains("nâng cao tốc độ giải quyết bài toán")
                || lower.contains("thái độ cầu tiến, trung thực")
                || lower.contains("nắm bắt nhanh yêu cầu phỏng vấn");
    }

    private static final Set<String> GENERIC_SKILL_STOPWORDS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
            "ứng", "viên", "thiếu", "chưa", "cần", "nắm", "vững", "biết", "hiểu", "rõ", "sâu",
            "kiến", "thức", "kỹ", "năng", "thuật", "trọng", "tâm", "chuyên", "môn", "nền", "tảng",
            "câu", "hỏi", "phỏng", "vấn", "giải", "quyết", "đề", "giao", "tiếp", "lập", "luận",
            "tốt", "hơn", "thêm", "các", "trong", "khi", "với", "của", "cho", "phần", "mềm", "khả",
            "làm", "việc", "tìm", "thực", "hiện", "trình", "bày", "hạn", "chế", "yếu", "kém", "còn",
            "một", "những", "được", "không", "hoặc", "nhưng", "tối", "ưu", "xuất", "sắc", "khá", "cao")));

    private Set<String> extractTechnicalSkillTokens(String text) {
        if (text == null || text.isBlank())
            return Collections.emptySet();
        String normalized = text.toLowerCase()
                .replaceAll("[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ#+./\\s-]",
                        " ");
        Set<String> tokens = new LinkedHashSet<>();
        for (String raw : normalized.split("\\s+")) {
            String t = raw.trim();
            if (t.length() >= 3 && !GENERIC_SKILL_STOPWORDS.contains(t)) {
                tokens.add(t);
            }
        }
        return tokens;
    }

    private String formatResolvedSkillLabel(String rawWeakness) {
        if (rawWeakness == null)
            return "";
        String cleaned = rawWeakness.trim()
                .replaceFirst(
                        "(?i)^(thiếu hụt|thiếu|chưa nắm vững|chưa nắm rõ|chưa hiểu rõ|chưa hiểu|chưa biết|hạn chế về|yếu về|cần cải thiện|cần bổ sung)\\s+",
                        "")
                .trim();
        if (cleaned.isEmpty())
            return rawWeakness.trim();
        return Character.toUpperCase(cleaned.charAt(0)) + cleaned.substring(1);
    }

    /**
     * Danh sách kỹ năng (phân tách bằng ", ") dùng để chọn câu hỏi, ưu tiên: kỹ
     * năng khớp từ kết quả phân tích CV
     * -> category nhận ra trong văn bản CV -> danh sách mặc định theo vị trí. Tên
     * kỹ năng luôn được chuẩn hóa.
     */
    private String extractCvSkills(UUID cvId, String position) {
        if (cvId != null) {
            try {
                Optional<CvAnalysis> analysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId);
                if (analysisOpt.isPresent()) {
                    List<String> matched = CvSkillNormalizer.fromList(analysisOpt.get().getMatchedSkills(),
                            objectMapper);
                    if (!matched.isEmpty()) {
                        return String.join(", ", matched);
                    }
                }
                Optional<CvData> dataOpt = cvDataRepository.findByCvId(cvId);
                if (dataOpt.isPresent()) {
                    CvData d = dataOpt.get();
                    // cv_data.skills hiện lưu đoạn đầu văn bản CV (không phải danh sách), nên dò
                    // category trong toàn văn
                    String text = d.getExtractedText() != null && !d.getExtractedText().isBlank()
                            ? d.getExtractedText()
                            : d.getSkills();
                    List<String> found = CvSkillNormalizer.fromFreeText(text,
                            questionBankRepository.findDistinctCategories());
                    if (!found.isEmpty()) {
                        return String.join(", ", found);
                    }
                }
            } catch (Exception e) {
                log.warn(">>> [Interview] Không thể trích xuất kỹ năng từ CV {}: {}", cvId, e.getMessage());
            }
        }

        return String.join(", ", CvSkillNormalizer.fromList(defaultSkillsFor(position), objectMapper));
    }

    private static String defaultSkillsFor(String position) {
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

    /**
     * Tên các dự án trong CV, ưu tiên bản bóc tách có cấu trúc (structuredContent)
     * rồi mới dò trong văn bản CV.
     */
    private List<String> extractCvProjects(UUID cvId) {
        if (cvId == null)
            return Collections.emptyList();
        try {
            Optional<CvData> dataOpt = cvDataRepository.findByCvId(cvId);
            if (dataOpt.isPresent()) {
                CvData d = dataOpt.get();
                List<String> projects = CvProjectExtractor.fromStructuredContent(d.getStructuredContent(),
                        objectMapper);
                if (projects.isEmpty()) {
                    projects = CvProjectExtractor.fromText(d.getExtractedText());
                }
                if (projects.isEmpty()) {
                    projects = CvProjectExtractor.fromText(d.getExperience());
                }
                log.info(">>> [Interview] Dự án tách từ CV {}: {}", cvId, projects);
                return projects;
            }
        } catch (Exception e) {
            log.warn(">>> [Interview] Lỗi tách dự án từ CV {}: {}", cvId, e.getMessage());
        }
        return Collections.emptyList();
    }

    private String extractCvMissingSkills(UUID cvId) {
        if (cvId == null)
            return "";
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
        List<InterviewQuestion> rawList = session.getQuestions() != null ? session.getQuestions()
                : questionRepository.findActiveBySessionIdOrderByOrderIndexAsc(session.getId());

        List<InterviewQuestion> qList = rawList.stream()
                .filter(q -> !Boolean.TRUE.equals(q.getIsReserve()))
                .toList();

        int total = qList.size();
        int progress = stateMachine.calculateProgressPercentage(session.getCurrentStage(),
                session.getCurrentQuestionIndex(), total);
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
        if (isGenericPlaceholder(sampleAnswer)) {
            sampleAnswer = lookupSampleAnswer(q);
        }

        sampleAnswer = displayAnswer(q, sampleAnswer);

        if (ansResponse != null
                && (ansResponse.getSuggestedAnswer() == null || ansResponse.getSuggestedAnswer().isBlank())) {
            ansResponse.setSuggestedAnswer(sampleAnswer);
        }

        return InterviewQuestionResponse.builder()
                .id(q.getId())
                .sessionId(q.getSession().getId())
                .content(displayContent(q))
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
                .starApplicable(StarRewritePolicy.isStarApplicable(q.getQuestionType(), q.getModule(), q.getContent()))
                .createdAt(q.getCreatedAt())
                .build();
    }

    private InterviewAnswerResponse mapToAnswerResponse(InterviewAnswer a, InterviewQuestion q) {
        if (a == null)
            return null;

        String suggestedAnswer = a.getSuggestedAnswer();
        if (isGenericPlaceholder(suggestedAnswer)) {
            suggestedAnswer = lookupSampleAnswer(q);
        }

        return InterviewAnswerResponse.builder()
                .id(a.getId())
                .questionId(a.getQuestion() != null ? a.getQuestion().getId() : (q != null ? q.getId() : null))
                .transcriptText(a.getTranscriptText())
                .durationSeconds(a.getDurationSeconds())
                .score(a.getScore())
                .feedback(a.getFeedback())
                .suggestedAnswer(displayAnswer(q, suggestedAnswer))
                .answeredAt(a.getAnsweredAt())
                .skipped(SKIPPED_ANSWER_TEXT.equals(a.getTranscriptText()))
                .build();
    }

    private boolean isGenericPlaceholder(String text) {
        if (text == null || text.isBlank())
            return true;
        String lower = text.trim().toLowerCase();
        return lower.contains("nên nêu rõ nguyên lý hoạt động")
                || lower.contains("nên giải thích rõ cơ chế")
                || lower.contains("nên chuẩn bị kỹ các khái niệm")
                || lower.contains("câu trả lời tối ưu nên giải thích")
                || lower.contains("nên phân tích rõ nguyên lý hoạt động")
                // Các khung mẫu chung do lookupSampleAnswer sinh ra (phiên cũ có thể đã lưu
                // vào sample_answer), không phải đáp án chuẩn của câu hỏi cụ thể
                || lower.startsWith("lời giải mẫu & hướng dẫn kỹ thuật:")
                || lower.startsWith("lời giải mẫu & quy trình 4 bước xử lý tình huống")
                || lower.startsWith("khung câu trả lời mẫu chuẩn theo mô hình star:")
                || lower.startsWith("bài giới thiệu bản thân mẫu mực:")
                // Placeholder LLM hay chép từ ví dụ JSON trong prompt
                || lower.startsWith("đáp án tham khảo...")
                || lower.contains("theo quy tắc ở trên")
                || lower.equals("câu trả lời mẫu theo star với situation, task, action, result cụ thể");
    }

    /**
     * Đáp án chuẩn dùng được: không rỗng và không phải placeholder/khung mẫu chung.
     */
    private boolean isUsableAnswerKey(String text) {
        return text != null && !text.isBlank() && !isGenericPlaceholder(text);
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /**
     * Chỉ tra đáp án chuẩn trong interview_question_bank; không có thì trả về null.
     */
    private String lookupBankSampleAnswer(InterviewQuestion q) {
        String qText = q != null && q.getContent() != null ? q.getContent().trim() : "";
        if (questionBankRepository == null || qText.isBlank()) {
            return null;
        }
        try {
            Optional<InterviewQuestionBank> bankOpt = questionBankRepository.findFirstByQuestionTrimmed(qText);
            if (bankOpt.isPresent()) {
                InterviewQuestionBank b = bankOpt.get();
                if (b.getAnswerDetail() != null && !b.getAnswerDetail().isBlank()) {
                    return formatBankSampleAnswer(b);
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private String lookupSampleAnswer(InterviewQuestion q) {
        if (q == null)
            return null;

        // 1. Tra cứu trực tiếp từ Ngân hàng câu hỏi (interview_question_bank) qua index
        String bankAnswer = lookupBankSampleAnswer(q);
        if (bankAnswer != null) {
            return bankAnswer;
        }

        // 2. Nếu là câu hỏi suy luận động (SITUATIONAL / BEHAVIORAL / TECHNICAL)
        String keywords = q.getExpectedKeywords() != null ? q.getExpectedKeywords() : "";
        QuestionType type = q.getQuestionType();

        if (type == QuestionType.SITUATIONAL) {
            return "Lời giải mẫu & Quy trình 4 bước xử lý tình huống sự cố thực tế chuẩn mực:\n\n" +
                    "1. Khoanh vùng & Xác định nguyên nhân (Detection & Isolation):\n" +
                    "- Ngay khi phát hiện sự cố, em sẽ kiểm tra hệ thống giám sát (APM, Prometheus, Grafana) và tra cứu Logs tập trung để xác định endpoint/dịch vụ phát sinh lỗi hoặc nghẽn.\n"
                    +
                    "- Tái hiện lỗi trên môi trường staging/local (nếu có thể) hoặc đối chiếu các bản commit/deploy gần nhất.\n\n"
                    +
                    "2. Biện pháp ứng cứu tức thời (Mitigation):\n" +
                    "- Nếu lỗi phát sinh sau đợt deploy mới: Ngay lập tức thực hiện Rollback về phiên bản ổn định gần nhất để bảo vệ trải nghiệm của người dùng.\n"
                    +
                    "- Nếu do quá tải lưu lượng: Kích hoạt Rate Limiting / Circuit Breaker, bổ sung cache tạm thời hoặc scale thêm instance phục vụ.\n\n"
                    +
                    "3. Khắc phục triệt để nguyên nhân gốc (Root Cause Analysis - RCA):\n" +
                    "- Kiểm tra và tối ưu câu truy vấn cơ sở dữ liệu (đánh chỉ mục Index, triệt tiêu N+1 queries), giải phóng bộ nhớ (vá memory leak), điều chỉnh Connection Pool hoặc sửa đổi logic thuật toán bị nghẽn.\n"
                    +
                    "- Bổ sung automated unit tests và integration tests bao phủ trường hợp biên (edge cases) vừa phát hiện.\n\n"
                    +
                    "4. Đúc kết bài học & Phòng ngừa tái diễn (Post-Mortem):\n" +
                    "- Viết tài liệu ghi nhận sự cố, bổ sung ngưỡng cảnh báo tự động (Alert thresholds) để phát hiện sớm bất thường trước khi người dùng bị ảnh hưởng.\n"
                    +
                    (!keywords.isBlank() ? "\n*Thuật ngữ kỹ thuật trọng tâm:* " + keywords : "");
        } else if (type == QuestionType.BEHAVIORAL) {
            return "Khung câu trả lời mẫu chuẩn theo mô hình STAR:\n" +
                    "- Situation (Bối cảnh): Nêu rõ dự án thực tế, thời điểm và nguyên nhân xuất hiện bất đồng quan điểm hoặc khó khăn cần giải quyết.\n"
                    +
                    "- Task (Nhiệm vụ): Trọng trách của bạn và mục tiêu chung của toàn đội ngũ (đảm bảo tiến độ, hiệu năng hoặc trải nghiệm người dùng).\n"
                    +
                    "- Action (Hành động): Chủ động lắng nghe phản hồi, tổ chức trao đổi dựa trên dữ liệu/prototype thực chứng, tôn trọng đồng nghiệp và cùng nhau đi đến giải pháp hài hòa nhất.\n"
                    +
                    "- Result (Kết quả): Bài toán được giải quyết trọn vẹn, tính năng phát hành đúng tiến độ và tăng cường sự tin cậy trong nội bộ nhóm.\n"
                    +
                    (!keywords.isBlank() ? "\n*Kỹ năng & Từ khóa trọng tâm:* " + keywords : "");
        } else if (type == QuestionType.WARM_UP) {
            return "Bài giới thiệu bản thân mẫu mực:\n\n" +
                    "Dạ em chào anh/chị. Em tên là [Họ và Tên], tốt nghiệp chuyên ngành Công nghệ Thông tin.\n\n" +
                    "- Về chuyên môn kỹ thuật: Em định hướng phát triển chuyên sâu, làm chủ các công nghệ nền tảng, có thói quen viết clean code và sử dụng thành thạo Git.\n\n"
                    +
                    "- Về dự án thực tế: Trong đồ án tốt nghiệp/dự án gần nhất, em trực tiếp thiết kế module chính, tích hợp RESTful API và tối ưu hóa trải nghiệm người dùng.\n\n"
                    +
                    "- Về mục tiêu cống hiến: Em mong muốn được gia nhập công ty để mang những kiến thức đã tích lũy đóng góp vào sản phẩm thực tế, đồng thời học hỏi thêm từ đội ngũ kỹ sư giàu kinh nghiệm.";
        }
        return "Lời giải mẫu & Hướng dẫn kỹ thuật:\n" +
                "1. Khái niệm cốt lõi: Giải thích định nghĩa, bản chất và nguyên lý vận hành ngầm (Under the hood) của công nghệ.\n"
                +
                "2. Cơ chế hoạt động: Phân tích luồng xử lý dữ liệu, ưu điểm, nhược điểm và sự đánh đổi (trade-off).\n"
                +
                "3. Ứng dụng thực tế & Lưu ý: Nêu rõ kịch bản áp dụng trong dự án thực tế, các lỗi phổ biến thường gặp và phương pháp tối ưu hiệu năng.\n"
                +
                (!keywords.isBlank() ? "\n*Thuật ngữ kỹ thuật cốt lõi:* " + keywords : "");
    }

    private InterviewReportResponse mapToReportResponse(InterviewReport r) {
        UUID cvId = (r.getSession() != null) ? r.getSession().getCvId() : null;
        UUID cvAnalysisId = null;
        if (cvId != null) {
            Optional<CvAnalysis> cvAnalysisOpt = cvAnalysisRepository.findFirstByCvIdOrderByAnalyzedAtDesc(cvId);
            if (cvAnalysisOpt.isPresent()) {
                cvAnalysisId = cvAnalysisOpt.get().getId();
            }
        }

        boolean isZeroScoreSession = r.getOverallScore() != null && r.getOverallScore() <= 0.0f;

        List<String> techDetails = readJsonList(r.getTechnicalDetails());
        String techTip = r.getTechnicalTip();
        if (techDetails.isEmpty() && r.getTechnicalScore() != null) {
            if (isZeroScoreSession) {
                techDetails = List.of("Chưa ghi nhận câu trả lời thực tế của ứng viên trong phiên phỏng vấn này.");
                techTip = techTip != null ? techTip
                        : "Hoàn thành trả lời các câu hỏi chuyên môn trong buổi phỏng vấn tiếp theo để nhận đánh giá chi tiết.";
            } else {
                float s = r.getTechnicalScore();
                techDetails = s >= 75
                        ? List.of("Nắm chắc các khái niệm nền tảng và best practices chuyên môn.",
                                "Khả năng liên hệ kiến thức với các bài toán thực tế tự tin.")
                        : (s >= 50
                                ? List.of("Nắm được khái niệm cơ bản nhưng còn lúng túng khi giải thích sâu.",
                                        "Có tư duy công nghệ đúng đắn nhưng thiếu dẫn chứng thực chiến.")
                                : List.of("Hổng kiến thức nền tảng trọng tâm của vị trí ứng tuyển.",
                                        "Chưa trình bày được giải pháp kỹ thuật cụ thể cho câu hỏi."));
                techTip = s >= 70 ? "Tiếp tục đào sâu vào kiến trúc hệ thống và tối ưu hiệu năng."
                        : "Ưu tiên ôn tập theo lộ trình Flashcards và làm lại các bài Quiz chuyên môn.";
            }
        }

        List<String> probDetails = readJsonList(r.getProblemSolvingDetails());
        String probTip = r.getProblemSolvingTip();
        if (probDetails.isEmpty() && r.getProblemSolvingScore() != null) {
            if (isZeroScoreSession) {
                probDetails = List
                        .of("Chưa có dữ liệu xử lý tình huống thực tế từ ứng viên trong phiên phỏng vấn này.");
                probTip = probTip != null ? probTip
                        : "Tham gia trả lời đầy đủ các câu hỏi tình huống để hệ thống phân tích tư duy giải quyết vấn đề.";
            } else {
                float s = r.getProblemSolvingScore();
                probDetails = s >= 75
                        ? List.of("Tiếp cận bài toán có phương pháp, biết phân tách vấn đề.",
                                "Tư duy logic nhạy bén, phản xạ tốt trước câu hỏi đổi yêu cầu.")
                        : (s >= 50
                                ? List.of("Đưa ra được hướng giải quyết nhưng chưa tính hết các edge cases.",
                                        "Giải pháp xử lý được phần ngọn nhưng chưa đào sâu root cause.")
                                : List.of("Lúng túng khi tiếp nhận đề bài, chưa có quy trình phân tích.",
                                        "Giải pháp đưa ra còn mơ hồ hoặc chưa khả thi trong thực tế."));
                probTip = s >= 70 ? "Rèn luyện thêm kỹ năng thiết kế hệ thống chịu tải cao."
                        : "Hãy áp dụng mô hình STAR hoặc phương pháp 5 Whys khi đối mặt với tình huống hóc búa.";
            }
        }

        List<String> commDetails = readJsonList(r.getCommunicationDetails());
        String commTip = r.getCommunicationTip();
        if (commDetails.isEmpty() && r.getCommunicationScore() != null) {
            if (isZeroScoreSession) {
                commDetails = List.of("Chưa có nội dung phản hồi thực tế để đánh giá khả năng diễn đạt và lập luận.");
                commTip = commTip != null ? commTip
                        : "Trình bày câu trả lời rõ ràng trong buổi phỏng vấn tiếp theo để nhận phản hồi về kỹ năng giao tiếp.";
            } else {
                float s = r.getCommunicationScore();
                commDetails = s >= 75
                        ? List.of("Trình bày mạch lạc, tự tin và phát âm rõ ràng.",
                                "Cấu trúc câu trả lời logic, tập trung vào trọng tâm.")
                        : (s >= 50
                                ? List.of("Diễn đạt đôi chỗ còn dài dòng hoặc dùng nhiều từ đệm.",
                                        "Chưa biết cách tóm lược ý chính khi trả lời câu hỏi rộng.")
                                : List.of("Câu trả lời thiếu cấu trúc rõ ràng, diễn đạt còn ấp úng.",
                                        "Khả năng giải thích khái niệm phức tạp một cách đơn giản còn yếu."));
                commTip = s >= 70 ? "Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực."
                        : "Áp dụng nguyên tắc 'Kết luận trước - Diễn giải sau' để câu trả lời luôn sắc bén.";
            }
        }

        List<String> focDetails = readJsonList(r.getFocusDetails());
        String focTip = r.getFocusTip();
        if (focDetails.isEmpty() && r.getFocusScore() != null && r.getFocusScore() > 0.0f) {
            float s = r.getFocusScore();
            focDetails = s >= 75
                    ? List.of("Duy trì giao tiếp bằng mắt trực diện với camera tự nhiên, ổn định.",
                            "Ít đảo mắt hoặc phân tâm bởi các yếu tố bên ngoài.")
                    : List.of("Thỉnh thoảng nhìn lệch khỏi camera hoặc nhìn xuống trong lúc trả lời.",
                            "Độ tập trung có xu hướng giảm nhẹ về cuối câu hỏi dài.");
            focTip = s >= 75 ? "Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại."
                    : "Đặt camera ngang tầm mắt và dán điểm đánh dấu nhỏ cạnh webcam để dễ định hình ánh nhìn.";
        }

        List<String> attDetails = readJsonList(r.getAttireDetails());
        String attTip = r.getAttireTip();
        if (attDetails.isEmpty() && r.getAttireScore() != null && r.getAttireScore() > 0.0f) {
            float s = r.getAttireScore();
            attDetails = s >= 75
                    ? List.of("Trang phục lịch sự, chỉnh chu phù hợp với môi trường công nghệ.",
                            "Tư thế ngồi thẳng thắn, góc máy quay ngang tầm mắt, đủ sáng.")
                    : List.of("Trang phục ở mức chấp nhận được, có thể nâng cấp thêm tính chuyên nghiệp.",
                            "Ánh sáng phòng hơi tối khiến khung hình chưa thật sự rõ nét.");
            attTip = s >= 75 ? "Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng."
                    : "Cải thiện nguồn sáng chiếu trực diện vào khuôn mặt và ngồi vững vàng trong suốt buổi.";
        }

        Float realCvScore = (cvId == null && r.getCvScore() != null && r.getCvScore() == 80.0f
                && (r.getCvMatchDetails() == null || r.getCvMatchDetails().isBlank()))
                        ? null
                        : r.getCvScore();

        List<String> cleanStrengths = isZeroScoreSession
                ? Collections.emptyList()
                : readJsonList(r.getStrengths()).stream()
                        .filter(s -> s != null && !s.isBlank())
                        .toList();

        List<String> cleanWeaknesses = isZeroScoreSession
                ? Collections.emptyList()
                : readJsonList(r.getWeaknesses()).stream()
                        .filter(w -> w != null && !w.isBlank())
                        .toList();

        return InterviewReportResponse.builder()
                .id(r.getId())
                .sessionId(r.getSession().getId())
                .cvId(cvId)
                .cvAnalysisId(cvAnalysisId)
                .overallScore(r.getOverallScore())
                .technicalScore(r.getTechnicalScore())
                .problemSolvingScore(r.getProblemSolvingScore())
                .communicationScore(r.getCommunicationScore())
                .focusScore(r.getFocusScore())
                .attireScore(r.getAttireScore())
                .cvScore(realCvScore)
                .cvMatchDetails(r.getCvMatchDetails())
                .recommendation(r.getRecommendation())
                .strengths(cleanStrengths)
                .weaknesses(cleanWeaknesses)
                .overallSummary(r.getOverallSummary())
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

    private QuestionType parseQuestionType(String str) {
        if (str == null)
            return QuestionType.TECHNICAL;
        try {
            return QuestionType.valueOf(str.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return QuestionType.TECHNICAL;
        }
    }

    private HireRecommendation parseRecommendation(String str) {
        if (str == null)
            return HireRecommendation.NO_HIRE;
        try {
            return HireRecommendation.valueOf(str.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return HireRecommendation.NO_HIRE;
        }
    }

    private String writeJsonString(Object obj) {
        if (obj == null)
            return "[]";
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> readJsonList(String json) {
        if (json == null || json.isBlank())
            return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {
            });
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    /**
     * Độ khó dùng cho câu dự phòng khi ứng viên trả lời xuất sắc:
     * INTERN -> Trung bình, FRESHER -> Nâng cao (service tự fallback nếu ngân hàng
     * không đủ câu).
     */
    /**
     * Các độ khó cao hơn hẳn {@code current} mà cấp bậc được phép nhận, ưu tiên mức
     * cao nhất trước
     * (vd. FRESHER/BASIC -> [ADVANCED, INTERMEDIATE]; INTERN/BASIC ->
     * [INTERMEDIATE]; INTERN/INTERMEDIATE -> []).
     * Trả về rỗng nếu chưa rõ độ khó hiện tại.
     */
    private static List<DifficultyLevel> harderDifficultiesFor(DifficultyLevel current, TargetLevel targetLevel) {
        if (current == null || targetLevel == null) {
            return List.of();
        }
        List<DifficultyLevel> harder = new ArrayList<>();
        DifficultyLevel[] all = DifficultyLevel.values();
        for (int i = all.length - 1; i >= 0; i--) {
            if (all[i].isHarderThan(current) && targetLevel.allows(all[i])) {
                harder.add(all[i]);
            }
        }
        return harder;
    }

    /**
     * Câu thay thế chỉ hợp lệ khi khó hơn hẳn câu hiện tại và không vượt trần cấp
     * bậc.
     */
    private static boolean isHarderReplacement(DifficultyLevel candidate, DifficultyLevel current,
            TargetLevel targetLevel) {
        return candidate != null && candidate.isHarderThan(current) && targetLevel.allows(candidate);
    }

    /**
     * Lấy ra khỏi {@code remaining} câu nên chọn tiếp theo. Mặc định là câu đứng
     * đầu (thứ hạng từ Question Bank);
     * chỉ đổi sang câu khác khi câu đó cùng độ khó, cùng tình trạng khớp kỹ năng
     * với câu đứng đầu
     * và thuộc category đang được dùng ít hơn. Không đổi từ câu mới sang câu đã hỏi
     * gần đây.
     */
    private static InterviewQuestionBank takeLeastUsedCategory(List<InterviewQuestionBank> remaining,
            Map<String, Integer> categoryUsage, List<String> selectionSkills, Set<String> recentQuestions) {
        InterviewQuestionBank head = remaining.get(0);
        boolean headMatched = InterviewQuestionBankServiceImpl.matchesAnySkill(head, selectionSkills);
        int bestIndex = 0;
        int bestUsage = categoryUsage.getOrDefault(categoryKey(head), 0);
        for (int i = 1; i < remaining.size() && bestUsage > 0; i++) {
            InterviewQuestionBank candidate = remaining.get(i);
            int usage = categoryUsage.getOrDefault(categoryKey(candidate), 0);
            if (usage < bestUsage
                    && (!recentQuestions.contains(candidate.getQuestion())
                            || recentQuestions.contains(head.getQuestion()))
                    && candidate.getDifficultyLevel() == head.getDifficultyLevel()
                    && InterviewQuestionBankServiceImpl.matchesAnySkill(candidate, selectionSkills) == headMatched) {
                bestIndex = i;
                bestUsage = usage;
            }
        }
        return remaining.remove(bestIndex);
    }

    /**
     * Câu kỹ thuật dự phòng khi Ngân hàng và LLM không đủ 5 câu. Mỗi câu một góc
     * (cơ chế, lựa chọn,
     * gỡ lỗi, hiệu năng, kiểm thử), đều là câu hỏi mở; %s là nhãn công nghệ ngắn.
     */
    private static final List<String> FALLBACK_TECH_ANGLES = List.of(
            "Trong %s, phần nào bạn nắm chắc nhất? Bạn giải thích cách phần đó hoạt động bên trong như đang hướng dẫn một bạn mới vào nhóm nhé?",
            "Khi làm với %s, bạn từng phải chọn giữa hai cách làm nào? Bạn đã cân nhắc những gì và vì sao chọn cách đó?",
            "Kể về một lỗi khó bạn từng gặp khi làm với %s, trong dự án, đồ án hay bài tập đều được. Bạn lần ra nguyên nhân bằng cách nào và rút ra được gì?",
            "Nếu một chức năng viết bằng %s chạy chậm dần khi dữ liệu tăng lên, bạn sẽ đo và tìm điểm nghẽn theo những bước nào?",
            "Bạn kiểm thử phần code dùng %s của mình như thế nào để yên tâm trước khi gửi cho người khác review?");

    /**
     * Nhãn ngắn gồm tối đa 3 công nghệ chính (ví dụ "Java, Spring Boot, RESTful
     * API") để chèn vào câu mẫu.
     * Bỏ mục trông như mảnh JD (quá dài, có dấu hai chấm hoặc xuống dòng); không
     * còn mục nào thì dùng vị trí.
     */
    static String shortStackLabel(List<String> skills, String fallback) {
        if (skills == null) {
            return fallback;
        }
        List<String> picked = skills.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> s.length() >= 2 && s.length() <= 30)
                .filter(s -> !s.contains(":") && !s.contains("\n"))
                .distinct()
                .limit(3)
                .toList();
        return picked.isEmpty() ? fallback : String.join(", ", picked);
    }

    /**
     * Vị trí của kỹ năng đầu tiên khớp category câu hỏi; không khớp kỹ năng nào thì
     * xếp cuối.
     */
    private static int skillRank(GeneratedQuestionDto question, List<String> skills) {
        if (skills != null) {
            for (int i = 0; i < skills.size(); i++) {
                String skill = skills.get(i);
                if (skill != null && skill.trim().length() > 1
                        && InterviewQuestionBankServiceImpl.containsWholeTerm(question.getCategory(), skill.trim())) {
                    return i;
                }
            }
        }
        return Integer.MAX_VALUE;
    }

    private static String categoryKey(InterviewQuestionBank question) {
        return question.getCategory() != null ? question.getCategory().trim().toLowerCase(Locale.ROOT) : "";
    }

    /**
     * Độ khó ban đầu của câu hỏi trong phiên (áp dụng chung cho câu Ngân hàng và
     * câu AI sinh):
     * đọc nhãn difficulty của DTO; không đọc được thì dùng mặc định theo cấp bậc
     * (INTERN: Cơ bản, FRESHER: Trung bình,
     * khớp mặc định của AI engine); kẹp về trần cấp bậc để INTERN không bao giờ
     * mang mức ADVANCED.
     */
    private static DifficultyLevel resolveInitialDifficulty(String rawDifficulty, TargetLevel targetLevel) {
        DifficultyLevel diff = DifficultyLevel.fromStrictOrLabel(rawDifficulty);
        if (diff == null) {
            diff = targetLevel == TargetLevel.INTERN ? DifficultyLevel.BASIC : DifficultyLevel.INTERMEDIATE;
        }
        return targetLevel.allows(diff) ? diff : targetLevel.maxDifficulty();
    }

    /**
     * Loại các phiên đã hủy khỏi lịch sử, thống kê và cửa sổ tránh trùng câu hỏi.
     */
    private static List<InterviewSession> withoutCancelled(List<InterviewSession> sessions) {
        if (sessions == null || sessions.isEmpty()) {
            return Collections.emptyList();
        }
        return sessions.stream()
                .filter(s -> s != null && s.getStatus() != InterviewStatus.CANCELLED)
                .toList();
    }

    /**
     * Câu chính đã đưa ra trong các phiên gần nhất của ứng viên (không tính phiên
     * hiện tại).
     */
    private Set<String> recentQuestionContents(UUID candidateId, UUID currentSessionId) {
        List<UUID> recentSessionIds = withoutCancelled(
                sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId)).stream()
                .map(InterviewSession::getId)
                .filter(id -> !id.equals(currentSessionId))
                .limit(RECENT_SESSION_WINDOW)
                .toList();
        return recentSessionIds.isEmpty()
                ? Set.of()
                : new HashSet<>(questionRepository.findActiveContentsBySessionIds(recentSessionIds));
    }

    /**
     * Tìm câu thay thế, ưu tiên câu chưa hỏi ở các phiên gần đây; không còn câu mới
     * phù hợp thì
     * mới dùng lại. Câu trong {@code usedInSession} luôn bị loại.
     */
    private InterviewQuestionBank findUnseenReplacement(String position, TargetLevel targetLevel,
            List<DifficultyLevel> difficulties, InterviewModule module, String category, String keyword,
            Set<String> usedInSession, Set<String> recentQuestions) {
        if (!recentQuestions.isEmpty()) {
            Set<String> excluded = new HashSet<>(usedInSession);
            excluded.addAll(recentQuestions);
            InterviewQuestionBank unseen = questionBankService.findReplacementQuestion(
                    position, targetLevel, difficulties, module, category, keyword, excluded);
            if (unseen != null) {
                return unseen;
            }
        }
        return questionBankService.findReplacementQuestion(
                position, targetLevel, difficulties, module, category, keyword, usedInSession);
    }

    /**
     * Ghi đè nội dung câu hỏi trong phiên bằng câu từ Ngân hàng, kèm độ khó thực tế
     * của câu đó.
     */
    private void applyBankReplacement(InterviewQuestion target, InterviewQuestionBank replacement,
            String fallbackCategory) {
        DifficultyLevel diff = replacement.getDifficultyLevel();
        String repBaseCat = stripDifficultySuffix(replacement.getCategory());
        target.setContent(replacement.getQuestion());
        target.setCategory((repBaseCat.isEmpty() ? fallbackCategory : repBaseCat) + " (" + diff.getLabel() + ")");
        target.setDifficultyLevel(diff);
        target.setSampleAnswer(formatBankSampleAnswer(replacement));
        target.setExpectedKeywords(replacement.getTags() != null ? replacement.getTags() : replacement.getCategory());
        questionRepository.save(target);
    }

    private static String stripDifficultySuffix(String category) {
        if (category == null) {
            return "";
        }
        return category
                .replace(" (Nâng cao)", "")
                .replace(" (Trung bình)", "")
                .replace(" (Cơ bản)", "")
                .trim();
    }

    private String formatBankSampleAnswer(InterviewQuestionBank b) {
        if (b == null)
            return "";
        return CodeExampleFormatter.renderAnswer(b.getAnswerDetail(), b.getQuestion(), b.getCodeExamples());
    }

    /**
     * Nội dung câu hỏi để hiển thị: thay marker mã nguồn bằng khối code. Bản lưu
     * trong phiên giữ nguyên
     * vì còn dùng để đối chiếu với Ngân hàng câu hỏi.
     */
    private String displayContent(InterviewQuestion q) {
        String content = q.getContent();
        if (!CodeExampleFormatter.needsRendering(content)) {
            return content;
        }
        return CodeExampleFormatter.renderQuestion(content, bankCodeExamples(content));
    }

    /**
     * Đáp án để hiển thị, kể cả đáp án của các phiên cũ còn lưu marker hoặc JSON
     * thô.
     */
    private String displayAnswer(InterviewQuestion q, String stored) {
        if (!CodeExampleFormatter.needsRendering(stored)) {
            return stored;
        }
        return CodeExampleFormatter.renderStoredAnswer(stored, q != null ? bankCodeExamples(q.getContent()) : null);
    }

    private String bankCodeExamples(String questionContent) {
        if (questionBankRepository == null || questionContent == null || questionContent.isBlank()) {
            return null;
        }
        try {
            return questionBankRepository.findFirstByQuestionTrimmed(questionContent.trim())
                    .map(InterviewQuestionBank::getCodeExamples)
                    .orElse(null);
        } catch (Exception e) {
            log.warn(">>> [InterviewService] Không tra được mã nguồn minh họa của câu hỏi: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Kết nối dữ liệu DB vào các hàm {@code @Tool} được định nghĩa tập trung trong
     * {@link AiTool}.
     */
    private List<AiTool> buildInterviewPlanningTools(UUID candidateId, String position) {
        return AiTool.createInterviewTools(
                () -> fetchCandidatePastWeaknessesJson(candidateId),
                topicQuery -> fetchQuestionBankRubricJson(position, topicQuery));
    }

    private String fetchCandidatePastWeaknessesJson(UUID candidateId) {
        if (candidateId == null || sessionRepository == null || reportRepository == null) {
            return "{\"weaknesses\": []}";
        }
        List<UUID> recentSessionIds = withoutCancelled(
                sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId))
                .stream()
                .map(InterviewSession::getId)
                .filter(Objects::nonNull)
                .limit(5)
                .toList();
        if (recentSessionIds.isEmpty()) {
            return "{\"weaknesses\": []}";
        }
        List<String> pastWeaknesses = Optional.ofNullable(reportRepository.findBySessionIdIn(recentSessionIds))
                .orElse(Collections.emptyList())
                .stream()
                .filter(r -> r != null && r.getOverallScore() != null && r.getOverallScore() > 0)
                .flatMap(r -> readJsonList(r.getWeaknesses()).stream())
                .filter(w -> !isNonSkillOrEmptyDiagnostic(w))
                .distinct()
                .limit(4)
                .toList();
        return writeJsonString(Map.of("weaknesses", pastWeaknesses));
    }

    private String fetchQuestionBankRubricJson(String position, String topicQuery) {
        if (questionBankService == null || topicQuery == null || topicQuery.isBlank()) {
            return "{}";
        }
        return questionBankService.retrieveBestGroundTruthByRag(position, topicQuery)
                .map(q -> writeJsonString(Map.of(
                        "referenceQuestion", Objects.requireNonNullElse(q.getQuestion(), ""),
                        "category", Objects.requireNonNullElse(q.getCategory(), ""),
                        "expectedAnswerSummary", Objects.requireNonNullElse(q.getAnswerDetail(), ""))))
                .orElse("{}");
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewQuestionHintResponse generateQuestionHint(UUID candidateId, UUID sessionId, UUID questionId) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(
                        () -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy phiên phỏng vấn"));
        InterviewQuestion question = questionRepository.findById(questionId)
                .filter(q -> q.getSession() != null && session.getId().equals(q.getSession().getId()))
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi"));

        if (aiService != null && aiService.isAvailable()) {
            try {
                String sys = "Bạn là AI Coach phỏng vấn IT. Ứng viên đang cần gợi ý nhanh để gỡ bí. KHÔNG viết đáp án hoàn chỉnh; chỉ đưa ra 2-3 ý chính (từ khóa ngắn) và 1 câu gợi ý cách tiếp cận theo tiếng Việt. Trả về JSON khớp schema: keyPoints (list string), approachTip (string).";
                String usr = "Vị trí: " + Objects.requireNonNullElse(session.getPosition(), "Developer")
                        + "\nCâu hỏi: " + question.getContent()
                        + "\nTừ khóa tham khảo: " + Objects.requireNonNullElse(question.getExpectedKeywords(), "");
                InterviewQuestionHintResponse res = aiService.generateStructured(sys, usr,
                        InterviewQuestionHintResponse.class);
                if (res != null && res.getKeyPoints() != null && !res.getKeyPoints().isEmpty()) {
                    return res;
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] AI hint fallback: {}", e.getMessage());
            }
        }

        List<String> fallbackKeys = new ArrayList<>();
        if (question.getExpectedKeywords() != null && !question.getExpectedKeywords().isBlank()) {
            Arrays.stream(question.getExpectedKeywords().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isBlank())
                    .limit(3)
                    .forEach(fallbackKeys::add);
        }
        if (fallbackKeys.isEmpty()) {
            fallbackKeys.add("Định nghĩa & bản chất cốt lõi");
            fallbackKeys.add("Ví dụ thực tế / Trade-off");
            fallbackKeys.add("Tác động hiệu năng hoặc bảo mật");
        }
        return InterviewQuestionHintResponse.builder()
                .keyPoints(fallbackKeys)
                .approachTip(
                        "Hãy trả lời ngắn gọn từ khái niệm cốt lõi, sau đó nêu 1 ví dụ thực tế bạn từng làm hoặc xử lý.")
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewStarRewriteResponse rewriteAnswerWithStar(UUID candidateId, UUID sessionId, UUID questionId) {
        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(
                        () -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy phiên phỏng vấn"));
        InterviewQuestion question = questionRepository.findById(questionId)
                .filter(q -> q.getSession() != null && session.getId().equals(q.getSession().getId()))
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy câu hỏi"));

        InterviewAnswer answer = answerRepository.findByQuestionId(questionId).orElse(null);
        String originalAnswer = answer != null ? answer.getTranscriptText() : null;
        boolean starApplicable = StarRewritePolicy.isStarApplicable(
                question.getQuestionType(), question.getModule(), question.getContent());

        if (!StarRewritePolicy.hasUsableAnswer(originalAnswer)) {
            return StarRewritePolicy.insufficientAnswer(starApplicable);
        }

        if (aiService != null && aiService.isAvailable()) {
            try {
                // Không gửi đáp án mẫu cho câu STAR: model dễ chép trải nghiệm trong đó thành
                // của ứng viên
                String reference = starApplicable ? ""
                        : "\nĐáp án chuẩn tham khảo: " + Objects.requireNonNullElse(question.getSampleAnswer(), "");
                String usr = "Vị trí: " + Objects.requireNonNullElse(session.getPosition(), "Developer")
                        + "\nCâu hỏi: " + question.getContent()
                        + reference
                        + "\nCâu trả lời gốc của ứng viên: " + originalAnswer;
                InterviewStarRewriteResponse res = aiService.generateStructured(
                        StarRewritePolicy.systemPrompt(starApplicable), usr, InterviewStarRewriteResponse.class);
                if (res != null && res.getImprovedAnswer() != null && !res.getImprovedAnswer().isBlank()) {
                    return StarRewritePolicy.enforce(res, starApplicable, question.getContent(), originalAnswer);
                }
            } catch (Exception e) {
                log.warn(">>> [InterviewService] AI STAR rewrite fallback: {}", e.getMessage());
            }
        }

        return StarRewritePolicy.systemFallback(starApplicable);
    }

    @Override
    @Transactional(readOnly = true)
    public QuickDrillConfigResponse getQuickDrillConfig(UUID candidateId) {
        Candidate candidate = candidateRepository.findById(candidateId).orElse(null);
        String position = (candidate != null && candidate.getPositionGoal() != null)
                ? candidate.getPositionGoal().name()
                : "BACKEND_DEVELOPER";
        String level = "FRESHER";
        UUID cvId = null;

        List<String> focusAreas = new ArrayList<>();

        // 1. Lấy kỹ năng thiếu & điểm yếu từ CV gần nhất
        List<CvAnalysis> analyses = cvAnalysisRepository.findByCandidateIdOrderByAnalyzedAtDesc(candidateId);
        if (!analyses.isEmpty()) {
            CvAnalysis latest = analyses.get(0);
            if (latest.getCv() != null) {
                cvId = latest.getCv().getId();
            }
            if (latest.getTargetPosition() != null && !latest.getTargetPosition().isBlank()) {
                position = latest.getTargetPosition();
            }
            if (latest.getTargetLevel() != null && !latest.getTargetLevel().isBlank()) {
                level = latest.getTargetLevel();
            }
            for (String s : readJsonList(latest.getMissingSkills())) {
                String clean = s.replaceAll("\\(.*?\\)", "").trim();
                if (!clean.isBlank() && !focusAreas.contains(clean)) {
                    focusAreas.add(clean);
                }
                if (focusAreas.size() >= 4)
                    break;
            }
        }

        // 2. Bổ sung điểm yếu từ các buổi phỏng vấn gần đây
        List<InterviewSession> recentSessions = withoutCancelled(
                sessionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId));
        if (!recentSessions.isEmpty()) {
            List<UUID> recentIds = recentSessions.stream()
                    .map(InterviewSession::getId)
                    .filter(Objects::nonNull)
                    .limit(5)
                    .toList();
            if (!recentIds.isEmpty()) {
                for (InterviewReport r : reportRepository.findBySessionIdIn(recentIds)) {
                    for (String w : readJsonList(r.getWeaknesses())) {
                        if (!isNonSkillOrEmptyDiagnostic(w) && !focusAreas.contains(w)) {
                            focusAreas.add(w);
                        }
                        if (focusAreas.size() >= 6)
                            break;
                    }
                    if (focusAreas.size() >= 6)
                        break;
                }
            }
        }

        if (focusAreas.isEmpty()) {
            focusAreas.add("Kiến thức nền tảng & Kiến trúc hệ thống");
            focusAreas.add("Xử lý tình huống thực tế theo chuẩn STAR");
        }

        String synthesizedJd = "Luyện tập trọng tâm khắc phục các điểm yếu và kỹ năng còn thiếu: "
                + String.join(", ", focusAreas)
                + ". Tập trung kiểm tra bản chất kỹ thuật, xử lý sự cố và ví dụ thực tế.";

        return QuickDrillConfigResponse.builder()
                .position(position)
                .level(level)
                .cvId(cvId)
                .focusAreas(focusAreas)
                .synthesizedJd(synthesizedJd)
                .build();
    }

    /**
     * Sắp xếp và cố định 10 câu hỏi theo đúng trình tự FSM (trạng thái
     * FOLLOW_UP_DEEP_DIVE chỉ kích hoạt động
     * khi câu TECHNICAL trả lời >= 85đ và được nâng lên câu khó hơn, vẫn giữ tổng
     * số câu TECHNICAL = 5):
     * GREETING (1) -> WARM_UP (1) -> TECHNICAL_CORE (5) -> SYSTEM_SCENARIO (1) ->
     * BEHAVIORAL_STAR (1) -> WRAP_UP (1).
     */
    private List<GeneratedQuestionDto> assembleFsmOrderedQuestions(
            StartInterviewRequest request,
            InterviewBlueprintDto blueprint,
            List<GeneratedQuestionDto> chosenQuestions,
            Map<InterviewModule, List<InterviewQuestionBank>> bankQuestionsByModule,
            Set<String> chosenQuestionContents,
            Set<String> recentQuestions,
            List<String> selectionSkills,
            InterviewQuestionPlanner.InterviewPlan plan,
            boolean isIntern) {

        String posLabel = request.getPosition() != null && !request.getPosition().isBlank()
                ? request.getPosition()
                : "Software Developer";
        String levelLabel = request.getLevel() != null && !request.getLevel().isBlank()
                ? request.getLevel()
                : "Fresher";
        // Không chèn nguyên văn topic (thường là cả JD nhiều dòng) vào câu mẫu, chỉ
        // dùng tên công nghệ chính
        String stackLabel = shortStackLabel(selectionSkills, posLabel);

        List<GeneratedQuestionDto> technicalPool = new ArrayList<>();
        List<GeneratedQuestionDto> followUpPool = new ArrayList<>();
        List<GeneratedQuestionDto> situationalPool = new ArrayList<>();
        List<GeneratedQuestionDto> bankSituational = new ArrayList<>();
        List<GeneratedQuestionDto> behavioralPool = new ArrayList<>();

        for (GeneratedQuestionDto q : chosenQuestions) {
            QuestionType qt = parseQuestionType(q.getQuestionType());
            switch (qt) {
                case TECHNICAL -> technicalPool.add(q);
                case FOLLOW_UP -> followUpPool.add(q);
                case SITUATIONAL -> situationalPool.add(q);
                case BEHAVIORAL -> behavioralPool.add(q);
                default -> {
                    /* GREETING / WARM_UP / WRAP_UP được tạo chuẩn theo FSM */ }
            }
        }

        // Bổ sung từ bankQuestionsByModule nếu bất kỳ pha nào còn thiếu
        if (bankQuestionsByModule != null) {
            for (Map.Entry<InterviewModule, List<InterviewQuestionBank>> entry : bankQuestionsByModule.entrySet()) {
                InterviewModule mod = entry.getKey();
                if (mod == InterviewModule.CODING && !plan.getEnabledModules().contains(InterviewModule.CODING)) {
                    continue;
                }
                for (InterviewQuestionBank b : entry.getValue()) {
                    if (b == null || b.getQuestion() == null)
                        continue;
                    if (questionDeduplicator.isDuplicate(b.getQuestion(), chosenQuestionContents))
                        continue;
                    QuestionType bType = parseQuestionType(b.getQuestionType());
                    GeneratedQuestionDto dto = GeneratedQuestionDto.builder()
                            .content(b.getQuestion())
                            .module(mod.name())
                            .competency(mod.getDescription())
                            .questionType(bType.name())
                            .category(b.getCategory())
                            .difficulty(b.getDifficultyLevel() != null ? b.getDifficultyLevel().getLegacyLabel()
                                    : (isIntern ? "CƠ BẢN" : "TRUNG BÌNH"))
                            .expectedKeywords(b.getTags() != null ? b.getTags() : b.getCategory())
                            .sampleAnswer(formatBankSampleAnswer(b))
                            .rubric("1đ: Chưa đạt/Sai cơ bản; 2đ: Dưới trung bình; 3đ: Đạt chuẩn/Đủ ý cơ bản; 4đ: Phân tích tốt; 5đ: Xuất sắc, giải thích chuyên sâu")
                            .estimatedDurationMinutes(mod.getEstimatedDuration(levelLabel))
                            .source("QUESTION_BANK")
                            .build();

                    if (bType == QuestionType.TECHNICAL && technicalPool.size() < 5) {
                        technicalPool.add(dto);
                        chosenQuestionContents.add(b.getQuestion());
                    } else if (bType == QuestionType.SITUATIONAL) {
                        // Chỉ là ứng viên; câu được chọn mới đưa vào chosenQuestionContents
                        bankSituational.add(dto);
                    } else if (bType == QuestionType.BEHAVIORAL && behavioralPool.isEmpty()) {
                        behavioralPool.add(dto);
                        chosenQuestionContents.add(b.getQuestion());
                    }
                }
            }
        }

        // Bảo đảm đủ đúng 5 câu TECHNICAL: mỗi câu dự phòng hỏi một góc khác nhau để
        // không lặp lại
        int techPadIdx = 0;
        while (technicalPool.size() < 5) {
            String fallbackTechContent = String.format(
                    FALLBACK_TECH_ANGLES.get(techPadIdx++ % FALLBACK_TECH_ANGLES.size()), stackLabel);
            technicalPool.add(GeneratedQuestionDto.builder()
                    .content(fallbackTechContent)
                    .module("FUNDAMENTALS")
                    .competency("Kiến thức kỹ thuật cốt lõi " + posLabel)
                    .questionType("TECHNICAL")
                    .category("Chuyên môn cốt lõi")
                    .difficulty(isIntern ? "CƠ BẢN" : "TRUNG BÌNH")
                    .expectedKeywords(stackLabel)
                    .rubric("1đ: Chưa rõ; 3đ: Hiểu cơ chế chính; 5đ: Phân tích sâu kèm trade-off")
                    .estimatedDurationMinutes(4.0)
                    .source("SYSTEM_FSM_TECH")
                    .build());
        }

        // 1. GREETING
        GeneratedQuestionDto greetingDto = GeneratedQuestionDto.builder()
                .content(String.format(
                        "Chào bạn, mình là Devie, người phỏng vấn bạn hôm nay cho vị trí %s (%s). Buổi trò chuyện sẽ đi qua phần giới thiệu, vài câu kỹ thuật, một tình huống thực tế và trải nghiệm làm việc nhóm. Bạn cứ trả lời theo cách bạn hiểu, không cần hoàn hảo. Bạn sẵn sàng thì mình bắt đầu nhé?",
                        posLabel, levelLabel))
                .questionType("GREETING")
                .module("LEARNING_OWNERSHIP")
                .competency("Chào hỏi & thiết lập tâm thế phỏng vấn")
                .category("Chào hỏi")
                .difficulty("CƠ BẢN")
                .expectedKeywords("Sẵn sàng, thái độ chuyên nghiệp")
                .sampleAnswer("Xin chào anh/chị, em đã sẵn sàng cho buổi phỏng vấn vị trí " + posLabel + " hôm nay.")
                .rubric("1đ: Chưa sẵn sàng; 3đ: Rõ ràng, lịch sự; 5đ: Tự tin, chuyên nghiệp")
                .estimatedDurationMinutes(1.0)
                .source("SYSTEM_GREETING")
                .build();

        // 2. WARM_UP
        String warmUpContent = (blueprint != null && blueprint.getWarmUpContext() != null
                && !blueprint.getWarmUpContext().isBlank())
                        ? blueprint.getWarmUpContext()
                        : InterviewQuestionBankServiceImpl.warmUpQuestion(posLabel);
        GeneratedQuestionDto warmUpDto = GeneratedQuestionDto.builder()
                .content(warmUpContent)
                .questionType("WARM_UP")
                .module("LEARNING_OWNERSHIP")
                .competency("Giao tiếp, phong thái và giới thiệu tổng quan bản thân")
                .category("Khởi động & Giới thiệu")
                .difficulty("CƠ BẢN")
                .expectedKeywords(
                        "Giới thiệu bản thân, học vấn, kỹ năng cốt lõi, kinh nghiệm dự án, mục tiêu nghề nghiệp")
                .sampleAnswer("Khung câu trả lời giới thiệu bản thân mẫu:\n"
                        + "Trình bày mạch lạc trong 2-3 phút: Tên, học vấn/chuyên ngành, kỹ năng cốt lõi, 1-2 dự án tiêu biểu (vai trò, giải pháp kỹ thuật, kết quả) và mục tiêu nghề nghiệp.")
                .rubric("1đ: Quá ngắn/chưa rõ; 3đ: Đủ thông tin cơ bản; 5đ: Tự tin, mạch lạc, gắn chặt vị trí ứng tuyển")
                .estimatedDurationMinutes(2.5)
                .source("SYSTEM_WARMUP")
                .build();

        // 4. SYSTEM_SCENARIO (1 câu tình huống): ưu tiên câu thuộc công nghệ đứng trước
        // trong selectionSkills
        // (công nghệ của JD đứng trước), cùng hạng thì giữ thứ tự: câu đã chọn trước,
        // câu bổ sung từ Ngân hàng sau
        List<GeneratedQuestionDto> situationalCandidates = new ArrayList<>(situationalPool);
        situationalCandidates.addAll(bankSituational);
        GeneratedQuestionDto pickedSituational = situationalCandidates.stream()
                .min(Comparator.comparingInt(q -> skillRank(q, selectionSkills)))
                .orElse(null);
        if (pickedSituational != null && bankSituational.contains(pickedSituational)) {
            chosenQuestionContents.add(pickedSituational.getContent());
        }
        GeneratedQuestionDto situationalDto = pickedSituational != null
                ? pickedSituational
                : GeneratedQuestionDto.builder()
                        .content(String.format(
                                "Giả sử bạn vừa đưa một tính năng dùng %s lên staging, và ngay trước giờ release tester báo một lỗi nghiêm trọng. Bạn sẽ bắt đầu từ đâu, và dựa vào những gì để quyết định sửa nóng hay lùi về bản cũ?",
                                stackLabel))
                        .questionType("SITUATIONAL")
                        .module("DEBUGGING")
                        .competency("Xử lý sự cố & tình huống thực tế")
                        .category("Xử lý tình huống")
                        .difficulty(isIntern ? "CƠ BẢN" : "TRUNG BÌNH")
                        .expectedKeywords("Reproduce, log/monitoring, khoanh vùng, rollback/hotfix, kiểm thử lại")
                        .rubric("1đ: Lúng túng; 3đ: Có quy trình debug hợp lý; 5đ: Chặt chẽ, có phòng ngừa tái diễn")
                        .estimatedDurationMinutes(4.5)
                        .source("SYSTEM_SCENARIO")
                        .build();
        situationalDto.setQuestionType("SITUATIONAL");

        // 5. BEHAVIORAL_STAR (1 câu hành vi)
        GeneratedQuestionDto behavioralDto = !behavioralPool.isEmpty()
                ? behavioralPool.get(0)
                : GeneratedQuestionDto.builder()
                        .content(
                                "Kể cho mình nghe về một lần bạn và đồng đội không cùng quan điểm về cách làm, hoặc cả nhóm bị dồn deadline, ở công việc, đồ án hay bài tập nhóm đều được. Lúc đó bạn đã làm gì, kết quả ra sao, và nếu làm lại bạn sẽ thay đổi điều gì?")
                        .questionType("BEHAVIORAL")
                        .module("LEARNING_OWNERSHIP")
                        .competency("Kỹ năng mềm, giao tiếp & làm việc nhóm (STAR)")
                        .category("Hành vi & STAR")
                        .difficulty("CƠ BẢN")
                        .expectedKeywords("Situation, Task, Action, Result, lắng nghe, phối hợp")
                        .rubric("1đ: Trả lời chung chung; 3đ: Có tình huống và hành động; 5đ: Rõ cấu trúc STAR và bài học rút ra")
                        .estimatedDurationMinutes(4.0)
                        .source("SYSTEM_BEHAVIORAL")
                        .build();
        behavioralDto.setQuestionType("BEHAVIORAL");

        // 6. WRAP_UP (1 câu tổng kết)
        GeneratedQuestionDto wrapUpDto = GeneratedQuestionDto.builder()
                .content(String.format(
                        "Phần chính của buổi phỏng vấn vị trí %s đến đây là xong. Trước khi kết thúc, bạn có câu hỏi nào dành cho nhà tuyển dụng hoặc muốn chia sẻ thêm điều gì không?",
                        posLabel))
                .questionType("WRAP_UP")
                .module("LEARNING_OWNERSHIP")
                .competency("Tổng kết & đặt câu hỏi phản hồi")
                .category("Tổng kết")
                .difficulty("CƠ BẢN")
                .expectedKeywords("Câu hỏi ngược lại, kỳ vọng phát triển, cảm ơn")
                .sampleAnswer(
                        "Em cảm ơn anh/chị đã dành thời gian phỏng vấn. Em muốn hỏi thêm về quy trình onboarding và định hướng kỹ thuật của team trong 6 tháng tới ạ.")
                .rubric("1đ: Không phản hồi; 3đ: Lịch sự, đúng mực; 5đ: Đặt câu hỏi sâu sắc thể hiện sự cầu tiến")
                .estimatedDurationMinutes(2.0)
                .source("SYSTEM_WRAPUP")
                .build();

        List<GeneratedQuestionDto> ordered = new ArrayList<>(10);
        ordered.add(greetingDto);
        ordered.add(warmUpDto);
        for (int i = 0; i < 5; i++) {
            GeneratedQuestionDto tech = technicalPool.get(i);
            tech.setQuestionType("TECHNICAL");
            ordered.add(tech);
        }
        ordered.add(situationalDto);
        ordered.add(behavioralDto);
        ordered.add(wrapUpDto);
        return ordered;
    }

    /**
     * Chọn câu hỏi chưa trả lời tiếp theo theo đúng thứ tự pha chuẩn của FSM:
     * GREETING -> WARM_UP -> TECHNICAL -> FOLLOW_UP -> SITUATIONAL -> BEHAVIORAL ->
     * WRAP_UP.
     */
    private InterviewQuestion pickNextQuestionByFsmOrder(List<InterviewQuestion> unansweredQuestions) {
        if (unansweredQuestions == null || unansweredQuestions.isEmpty()) {
            return null;
        }
        List<QuestionType> stageOrder = List.of(
                QuestionType.GREETING,
                QuestionType.WARM_UP,
                QuestionType.TECHNICAL,
                QuestionType.FOLLOW_UP,
                QuestionType.SITUATIONAL,
                QuestionType.BEHAVIORAL,
                QuestionType.WRAP_UP);
        for (QuestionType targetType : stageOrder) {
            for (InterviewQuestion q : unansweredQuestions) {
                if (q.getQuestionType() == targetType) {
                    return q;
                }
            }
        }
        return unansweredQuestions.get(0);
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewRoadmapResponse generateInterviewRoadmap(UUID candidateId, UUID sessionId) {
        if (aiService == null || !aiService.isAvailable()) {
            throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE);
        }

        InterviewSession session = sessionRepository.findByIdAndCandidateId(sessionId, candidateId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy phiên phỏng vấn"));

        InterviewReport report = reportRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Chưa có báo cáo cho phiên phỏng vấn này"));

        List<InterviewQuestion> questions = questionRepository.findBySessionIdOrderByOrderIndexAsc(sessionId);
        StringBuilder weakQuestionsSummary = new StringBuilder();
        int weakCount = 0;
        for (InterviewQuestion q : questions) {
            InterviewAnswer ans = answerRepository.findByQuestionId(q.getId()).orElse(null);
            boolean skipped = ans == null || ans.getTranscriptText() == null
                    || SKIPPED_ANSWER_TEXT.equals(ans.getTranscriptText());
            Float qScore = ans != null ? ans.getScore() : null;
            if (skipped || (qScore != null && qScore < 75.0f)) {
                weakCount++;
                if (weakCount <= 5) {
                    weakQuestionsSummary.append("- Câu hỏi [")
                            .append(q.getQuestionType() != null ? q.getQuestionType().name() : "GENERAL")
                            .append("]: ").append(q.getContent())
                            .append(" | Trạng thái: ")
                            .append(skipped ? "Bỏ qua / chưa trả lời" : ("Điểm " + Math.round(qScore) + "/100"))
                            .append("\n");
                    if (ans != null && ans.getFeedback() != null && !ans.getFeedback().isBlank()) {
                        weakQuestionsSummary.append("  Nhận xét: ").append(ans.getFeedback()).append("\n");
                    }
                }
            }
        }

        List<Object[]> flashcardRows = candidateReadinessRepository.findAvailableFlashcardSets();
        List<Object[]> quizRows = candidateReadinessRepository.findAvailableQuizzes();
        StringBuilder resourceCatalog = new StringBuilder();
        resourceCatalog.append("DANH SÁCH FLASHCARD CÓ SẴN TRONG HỆ THỐNG:\n");
        for (Object[] row : flashcardRows) {
            resourceCatalog.append("- id=").append(row[0])
                    .append(" | title=").append(row[1])
                    .append(" | topic=").append(row[2])
                    .append(" | position=").append(row[3])
                    .append(" | actionPath=/flashcards/").append(row[0]).append("\n");
        }
        resourceCatalog.append("\nDANH SÁCH QUIZ CÓ SẴN TRONG HỆ THỐNG:\n");
        for (Object[] row : quizRows) {
            resourceCatalog.append("- id=").append(row[0])
                    .append(" | title=").append(row[1])
                    .append(" | topic=").append(row[2])
                    .append(" | position=").append(row[3])
                    .append(" | actionPath=/quizzes/").append(row[0]).append("\n");
        }
        resourceCatalog.append("\nCÔNG CỤ KHÁC TRONG HỆ THỐNG:\n");
        resourceCatalog.append("- Luyện nhanh phỏng vấn 3 phút: type=QUICK_DRILL | actionPath=/interview?mode=quick\n");
        if (session.getCvId() != null) {
            resourceCatalog.append("- Chỉnh sửa CV bằng AI Studio: type=CV_EDITOR | actionPath=/resume/editor/")
                    .append(session.getCvId()).append("\n");
        }

        String systemPrompt = """
                Bạn là Devie — cố vấn nghề nghiệp & kỹ thuật cấp cao cho ứng viên IT (Intern/Fresher).
                Nhiệm vụ: Dựa trên kết quả phiên phỏng vấn vừa hoàn thành (điểm các tiêu chí, điểm yếu và các câu trả lời chưa tốt), xây dựng LỘ TRÌNH CẢI THIỆN CÁ NHÂN HÓA ngắn gọn, thực tế.

                QUY ĐỊNH BẮT BUỘC VỀ ĐẦU RA JSON:
                Chỉ trả về 1 object JSON thuần (không markdown, không giải thích ngoài JSON) với ĐÚNG tên các field sau:
                {
                  "estimatedWeeks": 3,
                  "summary": "Nhận xét 2-3 câu về điểm nghẽn chính rút ra từ buổi phỏng vấn và hướng khắc phục trọng tâm.",
                  "prioritySkills": ["Kỹ năng/Tiêu chí ưu tiên 1", "Kỹ năng/Tiêu chí ưu tiên 2"],
                  "phases": [
                    {
                      "stepOrder": 1,
                      "phaseTitle": "Tên giai đoạn cải thiện",
                      "durationLabel": "Tuần 1",
                      "priority": "HIGH",
                      "goal": "Mục tiêu cụ thể cần đạt",
                      "focusSkills": ["Kỹ năng 1", "Kỹ năng 2"],
                      "actionItems": [
                        "Hành động thực hành cụ thể 1",
                        "Hành động thực hành cụ thể 2"
                      ],
                      "resources": [
                        {
                          "type": "FLASHCARD",
                          "title": "Tên bộ thẻ hoặc bài luyện",
                          "actionPath": "/flashcards/1"
                        }
                      ]
                    }
                  ]
                }

                Nguyên tắc nội dung:
                1. Ngôn ngữ: Tiếng Việt tự nhiên, súc tích, bám sát đúng các câu hỏi yếu và tiêu chí thấp điểm của buổi phỏng vấn.
                2. "phases" gồm 2 đến 3 giai đoạn theo thứ tự ưu tiên HIGH -> MEDIUM -> LOW.
                3. Mỗi phase có ít nhất 2 "actionItems" cụ thể và 1-3 "resources" lấy đúng "actionPath" từ danh sách hệ thống cung cấp; "type" chỉ thuộc [FLASHCARD, QUIZ, QUICK_DRILL, CV_EDITOR].
                """;

        int overallScore = report.getOverallScore() != null ? Math.round(report.getOverallScore()) : 0;
        String userPrompt = String.format("""
                KẾT QUẢ PHIÊN PHỎNG VẤN:
                - Vị trí: %s
                - Cấp bậc: %s
                - Điểm tổng thể: %d/100
                - Kỹ thuật: %.0f/100 | Giải quyết vấn đề: %.0f/100 | Giao tiếp & STAR: %.0f/100
                - Điểm yếu từ báo cáo: %s
                - Nhận xét tổng quan: %s

                CÁC CÂU HỎI CẦN CẢI THIỆN (BỎ QUA HOẶC ĐIỂM < 75):
                %s

                %s
                """,
                Objects.requireNonNullElse(session.getPosition(), "Developer"),
                Objects.requireNonNullElse(session.getLevel(), "FRESHER"),
                overallScore,
                report.getTechnicalScore() != null ? report.getTechnicalScore() : 0f,
                report.getProblemSolvingScore() != null ? report.getProblemSolvingScore() : 0f,
                report.getCommunicationScore() != null ? report.getCommunicationScore() : 0f,
                Objects.requireNonNullElse(report.getWeaknesses(), "Không có ghi nhận cụ thể"),
                Objects.requireNonNullElse(report.getOverallSummary(), ""),
                weakQuestionsSummary.length() > 0 ? weakQuestionsSummary.toString() : "(Không có câu nào dưới 75 điểm; tập trung nâng cao độ sâu và tối ưu phản xạ trả lời)",
                resourceCatalog);

        InterviewRoadmapResponse response;
        try {
            response = aiService.generateStructured(AiTask.DEFAULT, systemPrompt, userPrompt, InterviewRoadmapResponse.class);
        } catch (Exception e) {
            log.error("Lỗi sinh lộ trình AI cho interview session {}", sessionId, e);
            throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE);
        }

        if (response == null
                || response.getSummary() == null || response.getSummary().isBlank()
                || response.getPhases() == null || response.getPhases().isEmpty()
                || response.getEstimatedWeeks() == null || response.getEstimatedWeeks() < 1) {
            log.warn("AI trả về lộ trình phỏng vấn không đầy đủ cho session {}: {}", sessionId, response);
            throw new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE);
        }

        response.setSessionId(sessionId);
        response.setPosition(session.getPosition());
        response.setLevel(session.getLevel());
        response.setOverallScore(overallScore);
        if (response.getPrioritySkills() == null) {
            response.setPrioritySkills(new ArrayList<>());
        }
        int order = 1;
        for (CandidateRoadmapResponse.RoadmapPhase phase : response.getPhases()) {
            if (phase.getStepOrder() == null) {
                phase.setStepOrder(order);
            }
            order++;
            if (phase.getFocusSkills() == null) {
                phase.setFocusSkills(new ArrayList<>());
            }
            if (phase.getActionItems() == null) {
                phase.setActionItems(new ArrayList<>());
            }
            if (phase.getResources() == null) {
                phase.setResources(new ArrayList<>());
            } else {
                for (CandidateRoadmapResponse.RecommendedResource res : phase.getResources()) {
                    if (res.getActionPath() == null || !res.getActionPath().startsWith("/")) {
                        String type = res.getType() != null ? res.getType().toUpperCase() : "";
                        switch (type) {
                            case "FLASHCARD" -> res.setActionPath("/flashcards");
                            case "QUIZ" -> res.setActionPath("/quizzes");
                            case "CV_EDITOR" -> res.setActionPath(
                                    session.getCvId() != null ? "/resume/editor/" + session.getCvId() : "/resume");
                            default -> res.setActionPath("/interview?mode=quick");
                        }
                    }
                }
            }
        }

        return response;
    }
}
