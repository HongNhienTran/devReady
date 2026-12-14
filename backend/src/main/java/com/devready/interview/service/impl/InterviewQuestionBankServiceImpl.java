package com.devready.interview.service.impl;

import com.devready.ai.embedding.SemanticEmbeddingService;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.ai.embedding.VectorEmbeddingRepository;
import com.devready.interview.service.InterviewQuestionBankService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.function.Predicate;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
public class InterviewQuestionBankServiceImpl implements InterviewQuestionBankService {

    private final InterviewQuestionBankRepository questionBankRepository;
    private final ObjectMapper objectMapper;
    private final SemanticEmbeddingService embeddingService;
    private final VectorEmbeddingRepository vectorRepository;

    public InterviewQuestionBankServiceImpl(
            InterviewQuestionBankRepository questionBankRepository,
            ObjectMapper objectMapper) {
        this(questionBankRepository, objectMapper, null, null);
    }

    @Autowired
    public InterviewQuestionBankServiceImpl(
            InterviewQuestionBankRepository questionBankRepository,
            ObjectMapper objectMapper,
            SemanticEmbeddingService embeddingService,
            VectorEmbeddingRepository vectorRepository) {
        this.questionBankRepository = questionBankRepository;
        this.objectMapper = objectMapper;
        this.embeddingService = embeddingService;
        this.vectorRepository = vectorRepository;
    }

    // Mẫu nhận diện module. Tất cả khớp trọn từ: "star" không khớp "startsWith", "test" không khớp "latest".
    private static final Pattern BEHAVIORAL_TEXT = wholeWords("làm việc nhóm|bất đồng(?!\\s+bộ)|star");

    /** Câu yêu cầu tự viết code. Câu lý thuyết chỉ nhắc tới "viết"/"implement" không tính. */
    private static final Pattern CODING_TASK_TEXT = Pattern.compile(
            // Mệnh lệnh ở đầu câu: "Viết decorator...", "Hãy cài đặt hàm...", "Implement ..."
            "(?:^|[.?!]\\s+)(?:hãy\\s+)?(?:(?:viết|implement)(?![\\p{L}\\p{N}])(?!\\s+(?:unit\\s+)?test)"
                    + "|cài đặt\\s+(?:hàm|thuật toán|class|hook)(?![\\p{L}\\p{N}]))"
                    // Yêu cầu tự cài đặt nằm giữa câu
                    + "|(?<![\\p{L}\\p{N}])(?:hãy\\s+viết|tự cài đặt|cài đặt thuật toán"
                    + "|tự viết\\s+(?:một\\s+)?(?:hàm|class|decorator|context manager)"
                    + "|(?:làm sao|làm thế nào để)\\s+(?:viết|cài đặt)\\s+hàm)(?![\\p{L}\\p{N}])",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private static final Pattern CODE_READING_TEXT = wholeWords(
            "đoạn (?:code|mã) sau|kết quả in ra|đọc code|in ra màn hình|in ra theo thứ tự|in ra gì|cho (?:ra )?kết quả gì");

    private static final Pattern TESTING_TEXT = wholeWords(
            "unit tests?|kiểm thử|tests?|testing|test cases?|mocks?|mocking|assert|pytest");

    private static Pattern wholeWords(String alternatives) {
        return Pattern.compile("(?<![\\p{L}\\p{N}])(?:" + alternatives + ")(?![\\p{L}\\p{N}])",
                Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    }

    public static String normalizePositionKey(String position) {
        if (position == null || position.isBlank()) {
            return "FRONTEND_DEVELOPER";
        }
        String p = position.toUpperCase().trim();
        if (p.contains("FRONTEND") || p.contains("FRONT-END") || p.contains("FRONT END")) {
            return "FRONTEND_DEVELOPER";
        }
        if (p.contains("BACKEND") || p.contains("BACK-END") || p.contains("BACK END")) {
            return "BACKEND_DEVELOPER";
        }
        if (p.contains("FULLSTACK") || p.contains("FULL-STACK") || p.contains("FULL STACK")) {
            return "FULLSTACK_DEVELOPER";
        }
        if (p.contains("MOBILE") || p.contains("IOS") || p.contains("ANDROID") || p.contains("FLUTTER")) {
            return "MOBILE_DEVELOPER";
        }
        if (p.contains("DEVOPS") || p.contains("CLOUD")) {
            return "DEVOPS_ENGINEER";
        }
        if (p.contains("DATA")) {
            return "DATA_ENGINEER";
        }
        if (p.contains("AI") || p.contains("MACHINE LEARNING")) {
            return "AI_ENGINEER";
        }
        if (p.contains("QA") || p.contains("TEST")) {
            return "QA_AUTOMATION";
        }
        return p.replaceAll("[\\s\\-]+", "_");
    }

    @Override
    public List<InterviewQuestionBank> findQuestionsForSession(String position, String level, String topic,
            String cvSkills, int limit) {
        List<String> skills = parseSkills(cvSkills, topic, position);
        return findQuestionsForCvBlueprintInternal(skills, position, level, limit, Set.of());
    }

    @Override
    public InterviewBlueprintDto buildInterviewBlueprint(String position, String level, String topic, String cvSkills,
            List<String> cvProjects, String cvMissingSkills) {
        String pos = (position != null && !position.isBlank()) ? position : "Frontend Developer";
        String lvl = TargetLevel.fromSessionLevel(level).name();

        List<String> matchedSkills = parseSkills(cvSkills, topic, pos);
        List<String> missingSkills = parseMissingSkills(cvMissingSkills);
        List<String> detectedProjects = cvProjects != null ? List.copyOf(cvProjects) : Collections.emptyList();

        // Chuẩn bị câu hỏi Warm-up: chỉ hỏi giới thiệu bản thân
        String warmUpContext = String.format(
                "Xin chào bạn! Rất vui được đồng hành cùng bạn trong buổi phỏng vấn vị trí %s (%s). Bạn hãy giới thiệu ngắn gọn về bản thân, quá trình học tập/kinh nghiệm lập trình và mục tiêu nghề nghiệp của bạn nhé?",
                pos, lvl);

        // Truy vấn danh sách câu hỏi phù hợp với các kỹ năng trong CV từ Question Bank
        // (ưu tiên CƠ BẢN trước)
        List<InterviewQuestionBank> prioritizedQuestions = findQuestionsForCvBlueprintInternal(matchedSkills, pos, lvl,
                10, Set.of());

        return InterviewBlueprintDto.builder()
                .candidatePosition(pos)
                .candidateLevel(lvl)
                .detectedProjects(detectedProjects)
                .matchedTechStacks(matchedSkills)
                .missingSkills(missingSkills)
                .warmUpContext(warmUpContext)
                .prioritizedQuestions(prioritizedQuestions)
                .build();
    }

    /** Chọn câu chưa hỏi gần đây trước; chỉ khi còn thiếu mới lấy lại câu trong {@code recentQuestions}. */
    private List<InterviewQuestionBank> findQuestionsForCvBlueprintInternal(List<String> skills, String position,
            String level, int limit, Set<String> recentQuestions) {
        Predicate<InterviewQuestionBank> fresh = q -> !recentQuestions.contains(q.getQuestion());
        List<InterviewQuestionBank> result = new ArrayList<>(
                selectByPriority(skills, position, level, limit, fresh));
        if (!recentQuestions.isEmpty() && result.size() < limit) {
            result.addAll(selectByPriority(skills, position, level, limit - result.size(), fresh.negate()));
        }
        return result;
    }

    private List<InterviewQuestionBank> selectByPriority(List<String> skills, String position,
            String level, int limit, Predicate<InterviewQuestionBank> eligible) {
        String normalizedPos = normalizePositionKey(position);
        TargetLevel targetLevel = TargetLevel.fromSessionLevel(level);
        List<DifficultyLevel> primaryDifficulties = primaryDifficultiesFor(targetLevel);
        List<DifficultyLevel> stretchDifficulties = stretchDifficultiesFor(targetLevel);
        Set<UUID> addedIds = new HashSet<>();

        // Tầng 1 (độ khó chính): INTERN: Cơ bản | FRESHER: Cơ bản + Trung bình
        TierSelection primaryTier = collectTier(
                normalizedPos, targetLevel, primaryDifficulties, skills, addedIds, limit, eligible);

        // Tầng 2 (độ khó mở rộng) chỉ khi tầng 1 chưa đủ: INTERN: Trung bình | FRESHER: Nâng cao
        TierSelection stretchTier = collectTier(
                normalizedPos, targetLevel, stretchDifficulties, skills, addedIds, limit - primaryTier.size(),
                eligible);

        // Không fallback sang cấp bậc khác hay độ khó ngoài 2 tầng trên (INTERN không bao giờ nhận ADVANCED).
        // Nếu ngân hàng thiếu câu, phần còn thiếu được LLM sinh bổ sung ở InterviewServiceImpl.

        // Trong mỗi tầng: câu khớp kỹ năng CV đứng trước câu bù; mỗi nhóm được re-rank Hybrid RAG
        // rồi xen kẽ category để đầu danh sách không dồn vào một chủ đề
        String ragQuery = String.join(" ", skills) + " " + normalizedPos + " " + (level != null ? level : "");
        List<InterviewQuestionBank> result = new ArrayList<>(primaryTier.size() + stretchTier.size());
        for (TierSelection tier : List.of(primaryTier, stretchTier)) {
            result.addAll(interleaveByCategory(rerankByRag(tier.matched(), ragQuery, skills)));
            result.addAll(interleaveByCategory(rerankByRag(tier.filler(), ragQuery, skills)));
        }
        return result;
    }

    /** Câu được chọn của một tầng độ khó: khớp kỹ năng CV và câu bù thêm cho đủ số lượng. */
    private record TierSelection(List<InterviewQuestionBank> matched, List<InterviewQuestionBank> filler) {
        int size() {
            return matched.size() + filler.size();
        }
    }

    /**
     * Gom câu hỏi của một tầng độ khó (đúng vị trí + đúng cấp bậc) cho đến khi đủ {@code tierLimit}:
     * chia suất luân phiên giữa các kỹ năng CV (khớp trọn từ trên category / tags), còn thiếu thì bù
     * bằng câu cùng tầng, xen kẽ giữa các category.
     */
    private TierSelection collectTier(String normalizedPos, TargetLevel targetLevel,
            List<DifficultyLevel> difficulties, List<String> skills, Set<UUID> addedIds, int tierLimit,
            Predicate<InterviewQuestionBank> eligible) {
        TierSelection tier = new TierSelection(new ArrayList<>(), new ArrayList<>());
        if (tierLimit <= 0 || difficulties.isEmpty()) {
            return tier;
        }
        List<InterviewQuestionBank> pool = new ArrayList<>(questionBankRepository
                .findByPositionLevelDifficultyAndKeyword(normalizedPos, targetLevel, difficulties, null));
        pool.removeIf(eligible.negate());
        Collections.shuffle(pool);

        // Mỗi kỹ năng một hàng đợi; bỏ kỹ năng trùng nhau chỉ khác hoa/thường
        Map<String, Deque<InterviewQuestionBank>> bySkill = new LinkedHashMap<>();
        for (String skill : skills) {
            if (skill.length() < 2)
                continue;
            bySkill.computeIfAbsent(skill.toLowerCase(Locale.ROOT), key -> pool.stream()
                    .filter(q -> containsWholeTerm(q.getCategory(), skill) || containsWholeTerm(q.getTags(), skill))
                    .collect(Collectors.toCollection(ArrayDeque::new)));
        }
        takeRoundRobin(new ArrayList<>(bySkill.values()), tier.matched(), addedIds, tierLimit);

        List<InterviewQuestionBank> rest = pool.stream().filter(q -> !addedIds.contains(q.getId())).toList();
        takeRoundRobin(groupByCategory(rest), tier.filler(), addedIds, tierLimit - tier.matched().size());
        return tier;
    }

    /** Lấy luân phiên mỗi hàng đợi một câu chưa chọn, cho đến khi đủ {@code limit} hoặc hết câu. */
    private static void takeRoundRobin(List<Deque<InterviewQuestionBank>> queues, List<InterviewQuestionBank> target,
            Set<UUID> addedIds, int limit) {
        boolean progressed = true;
        while (progressed && target.size() < limit) {
            progressed = false;
            for (Deque<InterviewQuestionBank> queue : queues) {
                if (target.size() >= limit)
                    return;
                InterviewQuestionBank next = queue.poll();
                while (next != null && !addedIds.add(next.getId())) {
                    next = queue.poll();
                }
                if (next != null) {
                    target.add(next);
                    progressed = true;
                }
            }
        }
    }

    /** Nhóm theo category, giữ thứ tự xuất hiện của category và thứ tự câu trong mỗi category. */
    private static List<Deque<InterviewQuestionBank>> groupByCategory(List<InterviewQuestionBank> questions) {
        Map<String, Deque<InterviewQuestionBank>> groups = new LinkedHashMap<>();
        for (InterviewQuestionBank q : questions) {
            String key = q.getCategory() != null ? q.getCategory().trim().toLowerCase(Locale.ROOT) : "";
            groups.computeIfAbsent(key, k -> new ArrayDeque<>()).add(q);
        }
        return new ArrayList<>(groups.values());
    }

    /** Sắp lại danh sách để các category xen kẽ nhau, giữ thứ hạng bên trong mỗi category. */
    private static List<InterviewQuestionBank> interleaveByCategory(List<InterviewQuestionBank> ranked) {
        List<InterviewQuestionBank> result = new ArrayList<>(ranked.size());
        takeRoundRobin(groupByCategory(ranked), result, new HashSet<>(), ranked.size());
        return result;
    }

    /**
     * Re-ranking bằng Hybrid RAG (ONNX Vector Cosine 70% + Skill Match 30%) theo ngữ cảnh CV Skills & Vị trí.
     */
    private List<InterviewQuestionBank> rerankByRag(List<InterviewQuestionBank> tier, String ragQuery,
            List<String> skills) {
        if (tier.size() <= 1 || skills == null || skills.isEmpty()) {
            return tier;
        }
        boolean useVector = embeddingService != null && embeddingService.isAvailable();
        float[] queryVec = useVector ? embeddingService.embed(ragQuery) : new float[0];
        List<String> lowerSkills = skills.stream()
                .filter(Objects::nonNull)
                .map(s -> s.trim().toLowerCase(Locale.ROOT))
                .filter(s -> !s.isBlank())
                .toList();

        record ScoredItem(InterviewQuestionBank q, double score) {}
        List<ScoredItem> scored = new ArrayList<>(tier.size());
        for (InterviewQuestionBank q : tier) {
            String docText = (q.getCategory() != null ? q.getCategory() : "") + " "
                    + (q.getTags() != null ? q.getTags() : "") + " "
                    + (q.getQuestion() != null ? q.getQuestion() : "");
            String lowerDoc = docText.toLowerCase(Locale.ROOT);
            long matched = lowerSkills.stream().filter(lowerDoc::contains).count();
            double skillScore = lowerSkills.isEmpty() ? 0.0 : (double) matched / lowerSkills.size();

            double semanticScore = 0.0;
            if (useVector && queryVec.length > 0) {
                semanticScore = embeddingService.cosineSimilarity(queryVec, embeddingService.embed(docText));
            }
            double hybrid = useVector ? (0.70 * semanticScore + 0.30 * skillScore) : skillScore;
            scored.add(new ScoredItem(q, hybrid));
        }
        scored.sort((a, b) -> Double.compare(b.score(), a.score()));

        List<InterviewQuestionBank> reranked = new ArrayList<>(tier.size());
        for (ScoredItem s : scored) {
            reranked.add(s.q());
        }
        return reranked;
    }

    @Override
    public Optional<InterviewQuestionBank> retrieveBestGroundTruthByRag(String position, String questionText) {
        if (questionText == null || questionText.isBlank()) {
            return Optional.empty();
        }
        String normalizedPos = normalizePositionKey(position);

        // Ưu tiên truy vấn trực tiếp trên pgvector (HNSW)
        if (embeddingService != null && embeddingService.isAvailable()
                && vectorRepository != null && vectorRepository.isPgVectorAvailable()) {
            String queryVec = embeddingService.toPgVectorLiteral(embeddingService.embed(questionText));
            Optional<UUID> bestId = vectorRepository.findTopGroundTruthQuestionId(queryVec, normalizedPos, 0.62);
            if (bestId.isPresent()) {
                return questionBankRepository.findById(bestId.get());
            }
        }

        // Trường hợp chưa có vector trong DB hoặc test H2: đối chiếu theo tập ứng viên cùng vị trí
        List<InterviewQuestionBank> pool = questionBankRepository.findByPositionAndDifficulties(
                normalizedPos, List.of(DifficultyLevel.BASIC, DifficultyLevel.INTERMEDIATE));
        if (pool == null || pool.isEmpty()) {
            return Optional.empty();
        }

        String[] queryWords = questionText.toLowerCase(Locale.ROOT).split("\\s+");
        InterviewQuestionBank best = null;
        double bestScore = 0.0;
        for (InterviewQuestionBank q : pool) {
            if (q.getAnswerDetail() == null || q.getAnswerDetail().isBlank()) continue;
            String docText = ((q.getQuestion() != null ? q.getQuestion() : "") + " "
                    + (q.getCategory() != null ? q.getCategory() : "") + " "
                    + (q.getTags() != null ? q.getTags() : "")).toLowerCase(Locale.ROOT);
            int hits = 0;
            for (String w : queryWords) {
                if (w.length() >= 3 && docText.contains(w)) hits++;
            }
            double score = queryWords.length == 0 ? 0.0 : (double) hits / queryWords.length;
            if (score > bestScore && score >= 0.25) {
                bestScore = score;
                best = q;
            }
        }
        return Optional.ofNullable(best);
    }

    @Override
    public InterviewQuestionBank findReplacementQuestion(String position, TargetLevel targetLevel,
            DifficultyLevel difficultyLevel, String category, String keyword, Set<String> excludedQuestions) {
        TargetLevel primaryLevel = targetLevel != null ? targetLevel : TargetLevel.FRESHER;
        DifficultyLevel requested = difficultyLevel != null ? difficultyLevel : DifficultyLevel.BASIC;

        // Chuỗi độ khó hợp lệ theo cấp bậc:
        // - INTERN tối đa chỉ nhận INTERMEDIATE (tuyệt đối không giao câu ADVANCED cho Intern)
        // - FRESHER khi nâng cấp ưu tiên ADVANCED -> INTERMEDIATE; khi hạ cấp chỉ tìm BASIC
        List<DifficultyLevel> difficultyChain = switch (requested) {
            case ADVANCED -> primaryLevel == TargetLevel.INTERN
                    ? List.of(DifficultyLevel.INTERMEDIATE)
                    : List.of(DifficultyLevel.ADVANCED, DifficultyLevel.INTERMEDIATE);
            case INTERMEDIATE -> primaryLevel == TargetLevel.INTERN
                    ? List.of(DifficultyLevel.INTERMEDIATE)
                    : List.of(DifficultyLevel.INTERMEDIATE, DifficultyLevel.ADVANCED);
            case BASIC -> List.of(DifficultyLevel.BASIC);
        };

        return findReplacementQuestion(position, primaryLevel, difficultyChain, null, category, keyword,
                excludedQuestions);
    }

    @Override
    public InterviewQuestionBank findReplacementQuestion(String position, TargetLevel targetLevel,
            List<DifficultyLevel> allowedDifficulties, InterviewModule preferredModule,
            String category, String keyword, Set<String> excludedQuestions) {
        if (targetLevel == null || allowedDifficulties == null || allowedDifficulties.isEmpty()) {
            return null;
        }
        // Chỉ giữ các độ khó nằm trong trần của cấp bậc (INTERN tuyệt đối không nhận ADVANCED)
        List<DifficultyLevel> difficultyChain = allowedDifficulties.stream()
                .filter(targetLevel::allows)
                .distinct()
                .toList();
        if (difficultyChain.isEmpty()) {
            return null;
        }

        String cleanCategory = category != null ? category.trim() : "";
        if (cleanCategory.isEmpty()) {
            return null;
        }
        String normalizedPos = normalizePositionKey(position);
        List<String> keywordTokens = parseKeywordTokens(keyword, cleanCategory);

        for (DifficultyLevel diff : difficultyChain) {
            InterviewQuestionBank picked = pickBestCandidate(questionBankRepository
                    .findByPositionLevelDifficultyAndCategory(normalizedPos, targetLevel, List.of(diff), cleanCategory),
                    preferredModule, keywordTokens, excludedQuestions);
            if (picked != null) {
                return picked;
            }
        }

        // Không fallback sang cấp bậc hay category khác: trả về null để caller giữ nguyên câu hiện tại
        return null;
    }

    private static List<String> parseKeywordTokens(String rawKeyword, String categoryToSkip) {
        if (rawKeyword == null || rawKeyword.isBlank()) {
            return Collections.emptyList();
        }
        List<String> tokens = new ArrayList<>();
        for (String part : rawKeyword.split("[,;\n/]+")) {
            String clean = part.trim();
            if (clean.length() >= 2 && !clean.equalsIgnoreCase(categoryToSkip) && !tokens.contains(clean)) {
                tokens.add(clean);
                if (tokens.size() >= 5) {
                    break;
                }
            }
        }
        return tokens;
    }

    private static List<DifficultyLevel> primaryDifficultiesFor(TargetLevel level) {
        return level == TargetLevel.INTERN
                ? List.of(DifficultyLevel.BASIC)
                : List.of(DifficultyLevel.BASIC, DifficultyLevel.INTERMEDIATE);
    }

    private static List<DifficultyLevel> stretchDifficultiesFor(TargetLevel level) {
        return level == TargetLevel.INTERN
                ? List.of(DifficultyLevel.INTERMEDIATE)
                : List.of(DifficultyLevel.ADVANCED);
    }

    /**
     * Chọn câu chưa dùng tốt nhất trong danh sách (đã cùng cấp bậc, category, độ khó):
     * ưu tiên cùng {@code preferredModule}, sau đó khớp nhiều từ khóa hơn; bằng điểm thì bốc ngẫu nhiên.
     */
    private InterviewQuestionBank pickBestCandidate(List<InterviewQuestionBank> source, InterviewModule preferredModule,
            List<String> keywordTokens, Set<String> excludedQuestions) {
        if (source == null || source.isEmpty()) {
            return null;
        }
        List<InterviewQuestionBank> copy = new ArrayList<>(source);
        Collections.shuffle(copy);
        InterviewQuestionBank best = null;
        int bestScore = -1;
        for (InterviewQuestionBank q : copy) {
            if (excludedQuestions != null && excludedQuestions.contains(q.getQuestion())) {
                continue;
            }
            InterviewModule module = classifyQuestionModule(q);
            // Câu yêu cầu viết code chỉ được thay cho câu thuộc module CODING: tránh lọt vào phiên đã tắt Coding
            if (module == InterviewModule.CODING && preferredModule != InterviewModule.CODING) {
                continue;
            }
            int moduleScore = module == preferredModule ? 1 : 0;
            // Module luôn nặng hơn tổng điểm từ khóa (tối đa 5 từ khóa)
            int score = moduleScore * 100 + countKeywordHits(q, keywordTokens);
            if (score > bestScore) {
                best = q;
                bestScore = score;
            }
        }
        return best;
    }

    private static int countKeywordHits(InterviewQuestionBank q, List<String> keywordTokens) {
        String text = (q.getTags() != null ? q.getTags() : "") + " " + (q.getQuestion() != null ? q.getQuestion() : "");
        int hits = 0;
        for (String token : keywordTokens) {
            if (containsWholeTerm(text, token)) {
                hits++;
            }
        }
        return hits;
    }

    /**
     * {@code term} xuất hiện trọn vẹn trong {@code text} (không phân biệt hoa/thường), không phải một phần của
     * từ khác: "Java" không khớp "JavaScript", "SQL" không khớp "NoSQL".
     */
    private static boolean containsWholeTerm(String text, String term) {
        if (text == null || term == null || term.isBlank()) {
            return false;
        }
        return Pattern.compile("(?<![\\p{L}\\p{N}])" + Pattern.quote(term.trim()) + "(?![\\p{L}\\p{N}])",
                Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE).matcher(text).find();
    }

    /** Câu hỏi có khớp trọn từ (trên category / tags) với một kỹ năng CV hoặc chủ đề phỏng vấn hay không. */
    static boolean matchesAnySkill(InterviewQuestionBank question, String cvSkills, String topic) {
        return Stream.of(cvSkills, topic)
                .filter(Objects::nonNull)
                .flatMap(value -> Arrays.stream(value.split("[,;\n/]+")))
                .map(String::trim)
                .filter(skill -> skill.length() > 1)
                .anyMatch(skill -> containsWholeTerm(question.getCategory(), skill)
                        || containsWholeTerm(question.getTags(), skill));
    }

    private List<String> parseSkills(String cvSkills, String topic, String position) {
        Set<String> skillsSet = new LinkedHashSet<>();

        if (cvSkills != null && !cvSkills.isBlank()) {
            String[] parts = cvSkills.split("[,;\n/]+");
            for (String p : parts) {
                String clean = p.trim();
                if (!clean.isEmpty() && clean.length() > 1) {
                    skillsSet.add(clean);
                }
            }
        }

        if (topic != null && !topic.isBlank()) {
            String[] parts = topic.split("[,;\n/]+");
            for (String p : parts) {
                String clean = p.trim();
                if (!clean.isEmpty() && clean.length() > 1) {
                    skillsSet.add(clean);
                }
            }
        }

        if (skillsSet.isEmpty()) {
            String norm = normalizePositionKey(position);
            if ("BACKEND_DEVELOPER".equals(norm)) {
                skillsSet.addAll(List.of("Java", "Spring Boot", "SQL", "Database", "REST API", "Node.js", "Python"));
            } else if ("MOBILE_DEVELOPER".equals(norm)) {
                skillsSet.addAll(List.of("Flutter", "React Native", "Dart", "Android", "iOS"));
            } else if ("FULLSTACK_DEVELOPER".equals(norm)) {
                skillsSet.addAll(List.of("React", "TypeScript", "Node.js", "Java", "SQL", "REST API"));
            } else if ("DEVOPS_ENGINEER".equals(norm)) {
                skillsSet.addAll(List.of("Docker", "Kubernetes", "CI/CD", "Linux", "AWS"));
            } else if ("AI_ENGINEER".equals(norm)) {
                skillsSet.addAll(List.of("Python", "Machine Learning", "PyTorch", "Deep Learning", "LLM"));
            } else {
                // Mặc định FRONTEND_DEVELOPER
                skillsSet.addAll(List.of("React", "JavaScript", "TypeScript", "Next.js", "HTML", "CSS"));
            }
        }

        return new ArrayList<>(skillsSet);
    }

    private List<String> parseMissingSkills(String cvMissingSkills) {
        if (cvMissingSkills == null || cvMissingSkills.isBlank()) {
            return Collections.emptyList();
        }
        List<String> list = new ArrayList<>();
        String[] parts = cvMissingSkills.split("[,;\n/]+");
        for (String p : parts) {
            String clean = p.trim();
            if (!clean.isEmpty()) {
                list.add(clean);
            }
        }
        return list;
    }

    @Override
    public InterviewModule classifyQuestionModule(InterviewQuestionBank question) {
        if (question == null)
            return InterviewModule.FUNDAMENTALS;
        String text = (question.getQuestion() != null ? question.getQuestion() : "").toLowerCase();
        String cat = (question.getCategory() != null ? question.getCategory() : "").toLowerCase();
        String type = (question.getQuestionType() != null ? question.getQuestionType() : "").toUpperCase();

        if (type.contains("WARM_UP") || type.contains("BEHAVIORAL")) {
            return InterviewModule.LEARNING_OWNERSHIP;
        }
        // Loại câu hỏi do admin gán được ưu tiên hơn mọi suy đoán từ nội dung
        if (type.contains("CODING")) {
            return InterviewModule.CODING;
        }
        if (BEHAVIORAL_TEXT.matcher(text).find()) {
            return InterviewModule.LEARNING_OWNERSHIP;
        }
        if (CODING_TASK_TEXT.matcher(text).find()) {
            return InterviewModule.CODING;
        }
        if (CODE_READING_TEXT.matcher(text).find()) {
            return InterviewModule.CODE_READING;
        }
        if (text.contains("lỗi gì") || text.contains("debug") || text.contains("sửa lỗi") || text.contains("deadlock")
                || text.contains("memory leak") || text.contains("exception") || text.contains("sự cố")
                || text.contains("khắc phục") || text.contains("fix bug")) {
            return InterviewModule.DEBUGGING;
        }
        // Không xét tags: tag phụ (vd "bloc_test") không có nghĩa là câu hỏi về kiểm thử
        if (TESTING_TEXT.matcher(text).find() || TESTING_TEXT.matcher(cat).find()) {
            return InterviewModule.TESTING;
        }
        if (text.contains("dự án") || text.contains("project") || text.contains("đồ án")
                || text.contains("thực tế bạn đã")) {
            return InterviewModule.PROJECT_EXPERIENCE;
        }
        if (text.contains("bài toán") || text.contains("tối ưu") || text.contains("độ phức tạp")
                || text.contains("thuật toán") || text.contains("algorithm") || text.contains("concurrency")) {
            return InterviewModule.PROBLEM_SOLVING;
        }

        return InterviewModule.FUNDAMENTALS;
    }

    @Override
    public Map<InterviewModule, List<InterviewQuestionBank>> findQuestionsByModules(
            String position,
            String level,
            String topic,
            String cvSkills,
            Set<InterviewModule> enabledModules,
            Set<String> recentQuestions) {
        Map<InterviewModule, List<InterviewQuestionBank>> result = new EnumMap<>(InterviewModule.class);
        if (enabledModules == null || enabledModules.isEmpty()) {
            return result;
        }

        List<InterviewQuestionBank> candidateQuestions = findQuestionsForCvBlueprintInternal(
                parseSkills(cvSkills, topic, position), position, level, 40,
                recentQuestions != null ? recentQuestions : Set.of());

        for (InterviewQuestionBank q : candidateQuestions) {
            InterviewModule m = classifyQuestionModule(q);
            if (m == InterviewModule.CODING && !enabledModules.contains(InterviewModule.CODING)) {
                continue;
            }
            if (enabledModules.contains(m)) {
                result.computeIfAbsent(m, k -> new ArrayList<>()).add(q);
            }
        }

        return result;
    }
}
