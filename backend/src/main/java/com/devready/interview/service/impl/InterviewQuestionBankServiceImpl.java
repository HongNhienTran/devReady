package com.devready.interview.service.impl;

import com.devready.ai.nlp.RagRetriever;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.common.enums.DifficultyLevel;
import com.devready.common.enums.InterviewModule;
import com.devready.common.enums.TargetLevel;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.InterviewQuestionBankService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewQuestionBankServiceImpl implements InterviewQuestionBankService {

    private final InterviewQuestionBankRepository questionBankRepository;
    private final ObjectMapper objectMapper;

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
        return findQuestionsForCvBlueprintInternal(skills, position, level, limit);
    }

    @Override
    public InterviewBlueprintDto buildInterviewBlueprint(String position, String level, String topic, String cvSkills,
            String cvExperience, String cvMissingSkills) {
        String pos = (position != null && !position.isBlank()) ? position : "Frontend Developer";
        String lvl = TargetLevel.fromSessionLevel(level).name();

        List<String> matchedSkills = parseSkills(cvSkills, topic, pos);
        List<String> missingSkills = parseMissingSkills(cvMissingSkills);
        List<String> detectedProjects = extractProjectsFromExperience(cvExperience);

        // Chuẩn bị câu hỏi Warm-up: chỉ hỏi giới thiệu bản thân
        String warmUpContext = String.format(
                "Xin chào bạn! Rất vui được đồng hành cùng bạn trong buổi phỏng vấn vị trí %s (%s). Bạn hãy giới thiệu ngắn gọn về bản thân, quá trình học tập/kinh nghiệm lập trình và mục tiêu nghề nghiệp của bạn nhé?",
                pos, lvl);

        // Truy vấn danh sách câu hỏi phù hợp với các kỹ năng trong CV từ Question Bank
        // (ưu tiên CƠ BẢN trước)
        List<InterviewQuestionBank> prioritizedQuestions = findQuestionsForCvBlueprintInternal(matchedSkills, pos, lvl,
                10);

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

    private List<InterviewQuestionBank> findQuestionsForCvBlueprintInternal(List<String> skills, String position,
            String level, int limit) {
        String normalizedPos = normalizePositionKey(position);
        TargetLevel targetLevel = TargetLevel.fromSessionLevel(level);
        List<DifficultyLevel> primaryDifficulties = primaryDifficultiesFor(targetLevel);
        List<DifficultyLevel> stretchDifficulties = stretchDifficultiesFor(targetLevel);
        Set<UUID> addedIds = new HashSet<>();

        // Tầng 1 (độ khó chính): INTERN: Cơ bản | FRESHER: Cơ bản + Trung bình
        List<InterviewQuestionBank> primaryTier = collectTier(
                normalizedPos, targetLevel, primaryDifficulties, skills, addedIds, limit);

        // Tầng 2 (độ khó mở rộng) chỉ khi tầng 1 chưa đủ: INTERN: Trung bình | FRESHER: Nâng cao
        List<InterviewQuestionBank> stretchTier = collectTier(
                normalizedPos, targetLevel, stretchDifficulties, skills, addedIds, limit - primaryTier.size());

        // Không fallback sang cấp bậc khác hay độ khó ngoài 2 tầng trên (INTERN không bao giờ nhận ADVANCED).
        // Nếu ngân hàng thiếu câu, phần còn thiếu được LLM sinh bổ sung ở InterviewServiceImpl.

        // Re-rank Hybrid RAG riêng trong từng tầng để giữ thứ tự ưu tiên giữa các tầng độ khó
        String ragQuery = String.join(" ", skills) + " " + normalizedPos + " " + (level != null ? level : "");
        List<InterviewQuestionBank> result = new ArrayList<>(primaryTier.size() + stretchTier.size());
        result.addAll(rerankByRag(primaryTier, ragQuery, skills));
        result.addAll(rerankByRag(stretchTier, ragQuery, skills));
        return result;
    }

    /**
     * Gom câu hỏi của một tầng độ khó (đúng vị trí + đúng cấp bậc): ưu tiên khớp kỹ năng CV trước,
     * sau đó lấy thêm câu bất kỳ chủ đề cùng tầng cho đến khi đủ {@code tierLimit}.
     */
    private List<InterviewQuestionBank> collectTier(String normalizedPos, TargetLevel targetLevel,
            List<DifficultyLevel> difficulties, List<String> skills, Set<UUID> addedIds, int tierLimit) {
        List<InterviewQuestionBank> tier = new ArrayList<>();
        if (tierLimit <= 0 || difficulties.isEmpty()) {
            return tier;
        }
        for (String skill : skills) {
            if (skill.length() < 2)
                continue;
            appendShuffled(questionBankRepository.findByPositionLevelDifficultyAndKeyword(
                    normalizedPos, targetLevel, difficulties, skill), tier, addedIds, tierLimit);
            if (tier.size() >= tierLimit)
                return tier;
        }
        appendShuffled(questionBankRepository.findByPositionLevelDifficultyAndKeyword(
                normalizedPos, targetLevel, difficulties, null), tier, addedIds, tierLimit);
        return tier;
    }

    /**
     * Re-ranking bằng Hybrid RAG (TF-IDF Cosine + Keyword Overlap) theo ngữ cảnh CV Skills & Vị trí,
     * chỉ sắp xếp lại bên trong một tầng.
     */
    private static List<InterviewQuestionBank> rerankByRag(List<InterviewQuestionBank> tier, String ragQuery,
            List<String> skills) {
        if (tier.size() <= 1 || skills == null || skills.isEmpty()) {
            return tier;
        }
        List<RagRetriever.RagDocument<InterviewQuestionBank>> docs = new ArrayList<>(tier.size());
        for (InterviewQuestionBank q : tier) {
            String docText = (q.getCategory() != null ? q.getCategory() : "") + " "
                    + (q.getTags() != null ? q.getTags() : "") + " "
                    + (q.getQuestion() != null ? q.getQuestion() : "");
            docs.add(new RagRetriever.RagDocument<>(
                    q.getId() != null ? q.getId().toString() : "",
                    docText,
                    q));
        }
        List<RagRetriever.ScoredDocument<InterviewQuestionBank>> ranked = RagRetriever.retrieveTopK(ragQuery, docs,
                tier.size(), 0.0);
        if (ranked.isEmpty()) {
            return tier;
        }
        List<InterviewQuestionBank> reranked = new ArrayList<>(tier.size());
        Set<InterviewQuestionBank> seen = new HashSet<>();
        for (RagRetriever.ScoredDocument<InterviewQuestionBank> sd : ranked) {
            if (seen.add(sd.payload())) {
                reranked.add(sd.payload());
            }
        }
        for (InterviewQuestionBank q : tier) {
            if (seen.add(q)) {
                reranked.add(q);
            }
        }
        return reranked;
    }

    @Override
    public Optional<InterviewQuestionBank> retrieveBestGroundTruthByRag(String position, String questionText) {
        if (questionText == null || questionText.isBlank()) {
            return Optional.empty();
        }
        String normalizedPos = normalizePositionKey(position);
        // Giữ nguyên phạm vi barem như trước: các câu Cơ bản + Trung bình theo vị trí (mọi cấp bậc)
        List<InterviewQuestionBank> pool = new ArrayList<>();
        List<InterviewQuestionBank> candidates = questionBankRepository.findByPositionAndDifficulties(
                normalizedPos, List.of(DifficultyLevel.BASIC, DifficultyLevel.INTERMEDIATE));
        if (candidates != null)
            pool.addAll(candidates);
        if (pool.isEmpty()) {
            return Optional.empty();
        }

        List<RagRetriever.RagDocument<InterviewQuestionBank>> docs = new ArrayList<>(pool.size());
        for (InterviewQuestionBank q : pool) {
            if (q.getAnswerDetail() == null || q.getAnswerDetail().isBlank())
                continue;
            String docText = (q.getQuestion() != null ? q.getQuestion() : "") + " "
                    + (q.getCategory() != null ? q.getCategory() : "") + " "
                    + (q.getTags() != null ? q.getTags() : "");
            docs.add(new RagRetriever.RagDocument<>(
                    q.getId() != null ? q.getId().toString() : "",
                    docText,
                    q));
        }

        List<RagRetriever.ScoredDocument<InterviewQuestionBank>> top = RagRetriever.retrieveTopK(questionText, docs, 1,
                0.25);
        if (!top.isEmpty()) {
            return Optional.of(top.get(0).payload());
        }
        return Optional.empty();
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

        String normalizedPos = normalizePositionKey(position);
        String cleanCategory = category != null ? category.trim() : "";
        List<String> keywordTokens = parseKeywordTokens(keyword, cleanCategory);

        // Ưu tiên 1: Đúng vị trí + Đúng cấp bậc phiên + Khớp chủ đề (category) qua chuỗi độ khó
        InterviewQuestionBank byCategory = findInDifficultyChainByTopics(
                normalizedPos, targetLevel, difficultyChain,
                cleanCategory.isEmpty() ? Collections.emptyList() : List.of(cleanCategory),
                preferredModule, excludedQuestions);
        if (byCategory != null) {
            return byCategory;
        }

        // Ưu tiên 2: Đúng vị trí + Đúng cấp bậc phiên + Khớp từ khóa chuyên môn (expectedKeywords)
        InterviewQuestionBank byKeywords = findInDifficultyChainByTopics(
                normalizedPos, targetLevel, difficultyChain, keywordTokens, preferredModule, excludedQuestions);
        if (byKeywords != null) {
            return byKeywords;
        }

        // Ưu tiên 3: Đúng vị trí + Đúng cấp bậc phiên (bất kỳ chủ đề cùng vị trí)
        for (DifficultyLevel diff : difficultyChain) {
            InterviewQuestionBank picked = pickFirstNotExcluded(questionBankRepository
                    .findByPositionLevelDifficultyAndKeyword(normalizedPos, targetLevel, List.of(diff), null),
                    preferredModule, excludedQuestions);
            if (picked != null) {
                return picked;
            }
        }

        // Không fallback sang cấp bậc khác: không có câu phù hợp thì trả về null để caller giữ nguyên câu hiện tại
        return null;
    }

    private InterviewQuestionBank findInDifficultyChainByTopics(
            String normalizedPos,
            TargetLevel level,
            List<DifficultyLevel> difficultyChain,
            List<String> topics,
            InterviewModule preferredModule,
            Set<String> excludedQuestions) {
        if (topics == null || topics.isEmpty()) {
            return null;
        }
        for (DifficultyLevel diff : difficultyChain) {
            List<DifficultyLevel> singleDiff = List.of(diff);
            for (String topic : topics) {
                if (topic == null || topic.isBlank()) {
                    continue;
                }
                InterviewQuestionBank picked = pickFirstNotExcluded(questionBankRepository
                        .findByPositionLevelDifficultyAndKeyword(normalizedPos, level, singleDiff, topic),
                        preferredModule, excludedQuestions);
                if (picked != null) {
                    return picked;
                }
            }
        }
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

    private static void appendShuffled(List<InterviewQuestionBank> source, List<InterviewQuestionBank> result,
            Set<UUID> addedIds, int limit) {
        if (source == null || source.isEmpty() || result.size() >= limit) {
            return;
        }
        List<InterviewQuestionBank> copy = new ArrayList<>(source);
        Collections.shuffle(copy);
        for (InterviewQuestionBank q : copy) {
            if (addedIds.add(q.getId())) {
                result.add(q);
                if (result.size() >= limit)
                    break;
            }
        }
    }

    /**
     * Bốc ngẫu nhiên một câu chưa dùng; nếu có {@code preferredModule} thì ưu tiên câu cùng module,
     * không có thì lấy câu chưa dùng bất kỳ trong danh sách (vẫn cùng cấp bậc & độ khó).
     */
    private InterviewQuestionBank pickFirstNotExcluded(List<InterviewQuestionBank> source,
            InterviewModule preferredModule, Set<String> excludedQuestions) {
        if (source == null || source.isEmpty()) {
            return null;
        }
        List<InterviewQuestionBank> copy = new ArrayList<>(source);
        Collections.shuffle(copy);
        InterviewQuestionBank firstAvailable = null;
        for (InterviewQuestionBank q : copy) {
            if (excludedQuestions != null && excludedQuestions.contains(q.getQuestion())) {
                continue;
            }
            if (preferredModule == null || classifyQuestionModule(q) == preferredModule) {
                return q;
            }
            if (firstAvailable == null) {
                firstAvailable = q;
            }
        }
        return firstAvailable;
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

    private List<String> extractProjectsFromExperience(String cvExperience) {
        if (cvExperience == null || cvExperience.isBlank()) {
            return Collections.emptyList();
        }

        List<String> projects = new ArrayList<>();
        // Tìm các dòng chứa tên dự án (Dự án: ..., Project: ..., Website ..., Hệ thống
        // ...)
        Pattern pattern = Pattern
                .compile("(?i)(dự án|project|hệ thống|ứng dụng|website|xây dựng)\\s*[:\\-]?\\s*([^\n,\\.]{3,50})");
        Matcher matcher = pattern.matcher(cvExperience);

        // Danh sách từ khóa học bổng / điểm số thuần túy - tuyệt đối không coi là dự án
        // kỹ thuật để hỏi
        Set<String> academicHonorBlacklist = Set.of(
                "học bổng", "scholarship", "khuyến khích", "sinh viên 5 tốt", "sinh viên xuất sắc",
                "khen thưởng", "gpa", "học kỳ", "kỳ học", "danh hiệu", "thành tích học tập");

        while (matcher.find() && projects.size() < 3) {
            String pName = matcher.group(2).trim();
            String pLower = pName.toLowerCase();

            boolean isAcademicHonor = academicHonorBlacklist.stream().anyMatch(pLower::contains);
            if (!isAcademicHonor && !pName.isEmpty() && !projects.contains(pName)) {
                projects.add(pName);
            }
        }

        return projects;
    }

    @Override
    public InterviewModule classifyQuestionModule(InterviewQuestionBank question) {
        if (question == null)
            return InterviewModule.FUNDAMENTALS;
        String text = (question.getQuestion() != null ? question.getQuestion() : "").toLowerCase();
        String cat = (question.getCategory() != null ? question.getCategory() : "").toLowerCase();
        String tags = (question.getTags() != null ? question.getTags() : "").toLowerCase();
        String type = (question.getQuestionType() != null ? question.getQuestionType() : "").toUpperCase();

        if (type.contains("WARM_UP")) {
            return InterviewModule.LEARNING_OWNERSHIP;
        }
        if (type.contains("BEHAVIORAL") || text.contains("làm việc nhóm") || text.contains("bất đồng")
                || text.contains("star")) {
            return InterviewModule.LEARNING_OWNERSHIP;
        }
        if (text.contains("viết hàm") || text.contains("cài đặt thuật toán") || text.contains("implement")
                || text.contains("viết code") || text.contains("viết class")) {
            return InterviewModule.CODING;
        }
        if (text.contains("đoạn code sau") || text.contains("đoạn mã sau") || text.contains("kết quả in ra")
                || text.contains("output") || text.contains("đọc code") || text.contains("in ra màn hình")) {
            return InterviewModule.CODE_READING;
        }
        if (text.contains("lỗi gì") || text.contains("debug") || text.contains("sửa lỗi") || text.contains("deadlock")
                || text.contains("memory leak") || text.contains("exception") || text.contains("sự cố")
                || text.contains("khắc phục") || text.contains("fix bug")) {
            return InterviewModule.DEBUGGING;
        }
        if (text.contains("unit test") || text.contains("kiểm thử") || cat.contains("test") || tags.contains("test")
                || text.contains("test case") || text.contains("mock") || text.contains("assert")) {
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
            Set<InterviewModule> enabledModules) {
        Map<InterviewModule, List<InterviewQuestionBank>> result = new EnumMap<>(InterviewModule.class);
        if (enabledModules == null || enabledModules.isEmpty()) {
            return result;
        }

        List<InterviewQuestionBank> candidateQuestions = findQuestionsForSession(position, level, topic, cvSkills, 40);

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
