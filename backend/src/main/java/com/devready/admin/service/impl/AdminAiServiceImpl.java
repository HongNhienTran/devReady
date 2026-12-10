package com.devready.admin.service.impl;

import com.devready.admin.dto.response.AdminAiInsightsResponse;
import com.devready.admin.dto.response.AdminAiInsightsResponse.SkillGapItem;
import com.devready.admin.dto.response.AdminAiQuestionDraftResponse;
import com.devready.admin.dto.response.AdminQuestionDuplicateResponse;
import com.devready.admin.service.AdminAiService;
import com.devready.ai.nlp.RagRetriever;
import com.devready.ai.service.AiService;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.entity.InterviewReport;
import com.devready.interview.entity.InterviewSession;
import com.devready.interview.enums.InterviewStatus;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.repository.InterviewReportRepository;
import com.devready.interview.repository.InterviewSessionRepository;
import com.devready.learning.flashcard.entity.Flashcard;
import com.devready.learning.flashcard.repository.FlashcardRepository;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.resume.entity.CvAnalysis;
import com.devready.resume.repository.CvAnalysisRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminAiServiceImpl implements AdminAiService {

    private final AiService aiService;
    private final CvAnalysisRepository cvAnalysisRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewReportRepository interviewReportRepository;
    private final InterviewQuestionBankRepository questionBankRepository;
    private final FlashcardRepository flashcardRepository;
    private final QuizQuestionRepository quizQuestionRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public record AiSummaryOutput(List<String> insights) {}

    @Override
    @Transactional(readOnly = true)
    public AdminAiInsightsResponse generateSystemInsights() {
        long totalCvAnalyses = cvAnalysisRepository.count();
        List<CvAnalysis> recentCvAnalyses = cvAnalysisRepository
                .findAll(PageRequest.of(0, 200, Sort.by(Sort.Direction.DESC, "analyzedAt")))
                .getContent();

        long totalSessions = interviewSessionRepository.count();
        long completedCount = 0L;
        long cancelledCount = 0L;
        for (Object[] row : interviewSessionRepository.countSessionsByStatus()) {
            if (row == null || row.length < 2 || row[0] == null) continue;
            String status = String.valueOf(row[0]).toUpperCase();
            long cnt = ((Number) row[1]).longValue();
            if ("COMPLETED".equals(status)) completedCount = cnt;
            else if ("CANCELLED".equals(status)) cancelledCount = cnt;
        }

        List<InterviewReport> recentReports = interviewReportRepository
                .findAll(PageRequest.of(0, 200, Sort.by(Sort.Direction.DESC, "evaluatedAt")))
                .getContent();
        List<InterviewQuestionBank> questions = questionBankRepository.findAll();
        List<Flashcard> flashcards = flashcardRepository.findAll();
        List<QuizQuestion> quizQuestions = quizQuestionRepository.findAll();

        // 1. Tổng hợp Top kỹ năng thiếu trong CV (dựa trên 200 bản phân tích gần nhất)
        Map<String, Long> missingSkillCounts = new HashMap<>();
        for (CvAnalysis cv : recentCvAnalyses) {
            for (String skill : parseSkills(cv.getMissingSkills())) {
                String clean = skill.replaceAll("(?i)\\s*\\(bắt buộc\\)\\s*", "").trim();
                if (!clean.isBlank()) {
                    missingSkillCounts.merge(clean, 1L, Long::sum);
                }
            }
        }

        List<Map.Entry<String, Long>> topMissing = missingSkillCounts.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(6)
                .toList();

        List<SkillGapItem> skillGaps = new ArrayList<>();
        for (Map.Entry<String, Long> entry : topMissing) {
            String skill = entry.getKey();
            String lower = skill.toLowerCase();

            long qbCount = questions.stream()
                    .filter(q -> containsIgnoreCase(q.getQuestion(), lower)
                            || containsIgnoreCase(q.getCategory(), lower)
                            || containsIgnoreCase(q.getTags(), lower))
                    .count();

            long fcCount = flashcards.stream()
                    .filter(f -> containsIgnoreCase(f.getTerm(), lower)
                            || containsIgnoreCase(f.getDefinition(), lower))
                    .count();

            long qzCount = quizQuestions.stream()
                    .filter(qz -> containsIgnoreCase(qz.getContent(), lower)
                            || containsIgnoreCase(qz.getAnswerSummary(), lower))
                    .count();

            long totalCoverage = qbCount + fcCount + qzCount;
            String severity = totalCoverage < 3 ? "HIGH" : (totalCoverage < 8 ? "MEDIUM" : "LOW");
            String rec = totalCoverage < 3
                    ? "Thiếu hụt nghiêm trọng — nên bổ sung câu hỏi phỏng vấn & bộ ôn tập cho \"" + skill + "\"."
                    : (totalCoverage < 8
                    ? "Nên mở rộng thêm câu hỏi thực hành & trắc nghiệm cho \"" + skill + "\"."
                    : "Kho nội dung đáp ứng ổn, có thể tinh chỉnh câu hỏi nâng cao.");

            skillGaps.add(SkillGapItem.builder()
                    .skillName(skill)
                    .cvMissingCount(entry.getValue())
                    .questionBankCount(qbCount)
                    .flashcardCount(fcCount)
                    .quizCount(qzCount)
                    .severity(severity)
                    .recommendation(rec)
                    .build());
        }

        // 2. Thống kê tổng quan phục vụ AI Executive Briefing
        double avgInterviewScore = recentReports.stream()
                .filter(r -> r.getOverallScore() != null)
                .mapToDouble(InterviewReport::getOverallScore)
                .average()
                .orElse(0.0);
        double avgCvScore = recentCvAnalyses.stream()
                .filter(c -> c.getScore() != null)
                .mapToDouble(CvAnalysis::getScore)
                .average()
                .orElse(0.0);

        List<String> executiveSummary = buildFallbackSummary(
                totalSessions, completedCount, cancelledCount,
                avgInterviewScore, totalCvAnalyses, avgCvScore, skillGaps
        );
        boolean aiGenerated = false;

        if (aiService.isAvailable() && (totalSessions > 0 || totalCvAnalyses > 0)) {
            try {
                String systemPrompt = """
                        Bạn là AI cố vấn điều hành hệ thống luyện phỏng vấn IT devReady.
                        Hãy phân tích số liệu hệ thống và đưa ra đúng 3 đến 4 nhận định ngắn gọn, thực tế bằng tiếng Việt
                        (mỗi nhận định 1-2 câu, tập trung vào xu hướng năng lực, lỗ hổng nội dung và hành động quản trị cụ thể).
                        """;
                String gapText = skillGaps.isEmpty()
                        ? "Chưa có kỹ năng thiếu nổi bật"
                        : skillGaps.stream()
                        .map(g -> String.format("%s (thiếu %d lượt CV, hiện có %d câu PV / %d flashcard / %d quiz)",
                                g.getSkillName(), g.getCvMissingCount(), g.getQuestionBankCount(), g.getFlashcardCount(), g.getQuizCount()))
                        .collect(Collectors.joining("; "));

                String userPrompt = String.format(
                        "Tổng phiên phỏng vấn: %d (Hoàn thành: %d, Đã hủy: %d). Điểm PV TB: %.1f/100. "
                                + "Tổng lượt chấm CV: %d (Điểm ATS TB: %.1f/100). "
                                + "Kho tri thức: %d câu hỏi PV, %d flashcard, %d câu quiz. "
                                + "Lỗ hổng kỹ năng nổi bật: %s.",
                        totalSessions, completedCount, cancelledCount, avgInterviewScore,
                        totalCvAnalyses, avgCvScore,
                        questions.size(), flashcards.size(), quizQuestions.size(),
                        gapText
                );

                AiSummaryOutput output = aiService.generateStructured(systemPrompt, userPrompt, AiSummaryOutput.class);
                if (output != null && output.insights() != null && !output.insights().isEmpty()) {
                    executiveSummary = output.insights().stream().limit(4).toList();
                    aiGenerated = true;
                }
            } catch (Exception ex) {
                log.warn(">>> [AdminAI] Fallback executive summary do lỗi LLM: {}", ex.getMessage());
            }
        }

        return AdminAiInsightsResponse.builder()
                .aiGenerated(aiGenerated)
                .generatedAt(Instant.now().toString())
                .executiveSummary(executiveSummary)
                .skillGaps(skillGaps)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminQuestionDuplicateResponse> checkDuplicateQuestions(String questionText) {
        if (questionText == null || questionText.isBlank()) {
            return Collections.emptyList();
        }
        List<InterviewQuestionBank> all = questionBankRepository.findAll();
        List<RagRetriever.RagDocument<InterviewQuestionBank>> docs = all.stream()
                .map(q -> new RagRetriever.RagDocument<>(
                        q.getId().toString(),
                        q.getQuestion() + " " + (q.getCategory() != null ? q.getCategory() : ""),
                        q
                ))
                .toList();

        List<RagRetriever.ScoredDocument<InterviewQuestionBank>> matches =
                RagRetriever.retrieveTopK(questionText, docs, 3, 0.45);

        return matches.stream()
                .map(m -> AdminQuestionDuplicateResponse.builder()
                        .id(m.payload().getId().toString())
                        .question(m.payload().getQuestion())
                        .category(m.payload().getCategory())
                        .targetPositions(m.payload().getTargetPositions())
                        .similarityPercent((int) Math.min(100, Math.round(m.score() * 100)))
                        .build())
                .toList();
    }

    @Override
    public AdminAiQuestionDraftResponse generateQuestionDraft(
            String position, String targetLevel, String difficultyLevel, String questionType, String topicHint) {
        String safePos = position != null && !position.isBlank() ? position : "BACKEND_DEVELOPER";
        TargetLevel requestedLevel = TargetLevel.fromStrict(targetLevel);
        if (requestedLevel == null) {
            requestedLevel = TargetLevel.resolveLegacy(targetLevel);
        }
        DifficultyLevel requestedDifficulty = DifficultyLevel.fromStrictOrLabel(difficultyLevel);
        if (requestedDifficulty == null) {
            requestedDifficulty = DifficultyLevel.resolveLegacy(difficultyLevel);
        }

        TargetLevel fallbackLevel = requestedLevel != null ? requestedLevel : TargetLevel.FRESHER;
        DifficultyLevel fallbackDiff = requestedDifficulty != null
                ? requestedDifficulty
                : (fallbackLevel == TargetLevel.INTERN ? DifficultyLevel.BASIC : DifficultyLevel.INTERMEDIATE);
        String safeType = questionType != null && !questionType.isBlank() ? questionType : "TECHNICAL";
        String safeTopic = topicHint != null && !topicHint.isBlank() ? topicHint : "Kiến thức cốt lõi";

        if (aiService.isAvailable()) {
            try {
                String systemPrompt = """
                        Bạn là chuyên gia kỹ thuật tạo câu hỏi phỏng vấn IT cho nền tảng devReady.
                        Hãy tạo 1 câu hỏi phỏng vấn chuẩn thực tế kèm barem đáp án chi tiết bằng tiếng Việt.
                        Câu hỏi phải phù hợp đúng cấp bậc ứng viên (targetLevel) và đúng độ khó (difficultyLevel) được yêu cầu.
                        Trả về đúng cấu trúc JSON: question, answerDetail, category, expectedKeywords (phân cách bằng dấu phẩy), codeExamples (có thể để rỗng nếu không cần code),
                        targetLevel (chỉ nhận "INTERN" hoặc "FRESHER"), difficultyLevel (chỉ nhận "BASIC", "INTERMEDIATE" hoặc "ADVANCED").
                        """;
                String targetLevelHint = requestedLevel != null
                        ? requestedLevel.name()
                        : "Tự đề xuất INTERN hoặc FRESHER (ưu tiên FRESHER)";
                String difficultyHint = requestedDifficulty != null
                        ? requestedDifficulty.name() + " (" + requestedDifficulty.getLabel() + ")"
                        : "Tự đề xuất BASIC, INTERMEDIATE hoặc ADVANCED phù hợp với cấp bậc và chủ đề";
                String userPrompt = String.format(
                        "Vị trí: %s | targetLevel: %s | difficultyLevel: %s | Loại câu hỏi: %s | Chủ đề gợi ý: %s",
                        safePos, targetLevelHint, difficultyHint, safeType, safeTopic
                );
                AdminAiQuestionDraftResponse draft =
                        aiService.generateStructured(systemPrompt, userPrompt, AdminAiQuestionDraftResponse.class);
                if (draft != null && draft.getQuestion() != null && !draft.getQuestion().isBlank()) {
                    TargetLevel aiLevel = TargetLevel.fromStrict(draft.getTargetLevel());
                    if (aiLevel == null) {
                        aiLevel = TargetLevel.resolveLegacy(draft.getTargetLevel());
                    }
                    DifficultyLevel aiDiff = DifficultyLevel.fromStrictOrLabel(draft.getDifficultyLevel());
                    if (aiDiff == null) {
                        aiDiff = DifficultyLevel.resolveLegacy(draft.getDifficultyLevel());
                    }
                    TargetLevel finalLevel = requestedLevel != null
                            ? requestedLevel
                            : (aiLevel != null ? aiLevel : fallbackLevel);
                    DifficultyLevel finalDiff = requestedDifficulty != null
                            ? requestedDifficulty
                            : (aiDiff != null ? aiDiff : fallbackDiff);
                    draft.setTargetLevel(finalLevel.name());
                    draft.setDifficultyLevel(finalDiff.name());
                    return draft;
                }
            } catch (Exception ex) {
                log.warn(">>> [AdminAI] Fallback draft question do lỗi LLM: {}", ex.getMessage());
            }
        }

        return AdminAiQuestionDraftResponse.builder()
                .question("Hãy trình bày nguyên lý hoạt động và các lưu ý thực tế khi áp dụng " + safeTopic + " trong dự án " + safePos + "?")
                .answerDetail("- Giải thích rõ khái niệm cốt lõi và bài toán mà " + safeTopic + " giải quyết.\n- Nêu ví dụ triển khai thực tế và các lỗi thường gặp cần tránh.")
                .category(safeTopic)
                .expectedKeywords(safeTopic + ", hiệu năng, thực tế triển khai")
                .codeExamples("")
                .targetLevel(fallbackLevel.name())
                .difficultyLevel(fallbackDiff.name())
                .build();
    }

    private List<String> buildFallbackSummary(
            long totalSessions, long completed, long cancelled,
            double avgInterview, long totalCvs, double avgCv, List<SkillGapItem> gaps) {
        List<String> list = new ArrayList<>();
        long completionPct = totalSessions > 0 ? Math.round((completed * 100.0) / totalSessions) : 0;
        list.add(String.format(
                "Tỷ lệ hoàn thành phỏng vấn đạt %d%% (%d/%d phiên, %d phiên hủy) với điểm trung bình %.1f/100.",
                completionPct, completed, totalSessions, cancelled, avgInterview
        ));
        list.add(String.format(
                "Hệ thống đã xử lý %d lượt phân tích CV với điểm ATS trung bình %.1f/100.",
                totalCvs, avgCv
        ));
        if (!gaps.isEmpty()) {
            SkillGapItem top = gaps.get(0);
            list.add(String.format(
                    "Kỹ năng \"%s\" đang thiếu nhiều nhất trong CV (%d lượt) nhưng chỉ có %d câu hỏi PV và %d câu Quiz — nên ưu tiên bổ sung.",
                    top.getSkillName(), top.getCvMissingCount(), top.getQuestionBankCount(), top.getQuizCount()
            ));
        }
        return list;
    }

    private List<String> parseSkills(String raw) {
        if (raw == null || raw.isBlank()) return Collections.emptyList();
        try {
            if (raw.trim().startsWith("[")) {
                return objectMapper.readValue(raw, new TypeReference<>() {});
            }
        } catch (Exception ignored) {}
        return Arrays.stream(raw.split("[,;\\n]"))
                .map(s -> s.replaceAll("^[\"'\\[\\s-]+|[\"'\\]\\s]+$", "").trim())
                .filter(s -> !s.isBlank())
                .toList();
    }

    private boolean containsIgnoreCase(String text, String keywordLower) {
        return text != null && text.toLowerCase().contains(keywordLower);
    }
}
