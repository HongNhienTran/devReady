package com.devready.interview.service.impl;

import com.devready.ai.nlp.RagRetriever;
import com.devready.interview.dto.InterviewBlueprintDto;
import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.common.enums.InterviewModule;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.InterviewQuestionBankService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewQuestionBankServiceImpl implements InterviewQuestionBankService {

    private final InterviewQuestionBankRepository questionBankRepository;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public int seedQuestionsFromResources() {
        log.info(">>> [QuestionBankSeeder] Bắt đầu quét các file câu hỏi phỏng vấn JSON...");
        int totalImported = 0;

        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource[] resources = resolver.getResources("classpath*:data/interview_questions/**/*.json");

            if (resources.length == 0) {
                log.warn(">>> [QuestionBankSeeder] Không tìm thấy file JSON nào trong classpath:data/interview_questions/");
                return 0;
            }

            // Làm sạch toàn bộ dữ liệu câu hỏi cũ trong CSDL trước khi nạp lại để tránh trùng lặp
            try {
                log.info(">>> [QuestionBankSeeder] Đang làm sạch dữ liệu cũ trong bảng interview_question_bank...");
                questionBankRepository.deleteAllInBatch();
                log.info(">>> [QuestionBankSeeder] Đã xóa sạch dữ liệu câu hỏi cũ thành công, chuẩn bị nạp mới từ {} file JSON.", resources.length);
            } catch (Exception ex) {
                log.warn(">>> [QuestionBankSeeder] Cảnh báo khi làm sạch bảng câu hỏi cũ: {}", ex.getMessage());
            }

            for (Resource res : resources) {
                String filename = res.getFilename();
                String uriStr = "";
                try {
                    uriStr = res.getURI().toString().replace('\\', '/').toUpperCase();
                } catch (Exception ignored) {}

                String folderPosition = "";
                if (uriStr.contains("/BACKEND_DEVELOPER/")) {
                    folderPosition = "BACKEND_DEVELOPER";
                } else if (uriStr.contains("/FRONTEND_DEVELOPER/")) {
                    folderPosition = "FRONTEND_DEVELOPER";
                } else if (uriStr.contains("/MOBILE_DEVELOPER/")) {
                    folderPosition = "MOBILE_DEVELOPER";
                }

                log.info(">>> [QuestionBankSeeder] Đang nạp file câu hỏi: {} (Vị trí thư mục: {})", filename, folderPosition);
                try (InputStream is = res.getInputStream()) {
                    String jsonContent = new String(is.readAllBytes(), StandardCharsets.UTF_8);
                    int count = importQuestionsFromJson(jsonContent, folderPosition);
                    totalImported += count;
                    log.info(">>> [QuestionBankSeeder] Nạp thành công {} câu hỏi từ file {}", count, filename);
                } catch (Exception e) {
                    log.error(">>> [QuestionBankSeeder] Lỗi khi đọc file {}: {}", filename, e.getMessage());
                }
            }

            log.info(">>> [QuestionBankSeeder] Tổng cộng đã nạp/cập nhật {} câu hỏi vào Ngân hàng câu hỏi.", totalImported);
        } catch (Exception e) {
            log.error(">>> [QuestionBankSeeder] Quá trình quét tài nguyên gặp sự cố: {}", e.getMessage());
        }

        return totalImported;
    }

    @Override
    @Transactional
    public int importQuestionsFromJson(String jsonContent) {
        return importQuestionsFromJson(jsonContent, "");
    }

    @Transactional
    public int importQuestionsFromJson(String jsonContent, String defaultPosition) {
        if (jsonContent == null || jsonContent.isBlank()) {
            return 0;
        }

        int count = 0;
        try {
            JsonNode root = objectMapper.readTree(jsonContent);
            if (root.isArray()) {
                for (JsonNode node : root) {
                    if (saveOrUpdateQuestionNode(node, defaultPosition)) {
                        count++;
                    }
                }
            } else if (root.isObject()) {
                if (root.has("questions") && root.get("questions").isArray()) {
                    for (JsonNode node : root.get("questions")) {
                        if (saveOrUpdateQuestionNode(node, defaultPosition)) {
                            count++;
                        }
                    }
                } else {
                    if (saveOrUpdateQuestionNode(root, defaultPosition)) {
                        count++;
                    }
                }
            }
        } catch (Exception e) {
            log.error(">>> [QuestionBankSeeder] Lỗi parse JSON câu hỏi: {}", e.getMessage());
        }

        return count;
    }

    private boolean saveOrUpdateQuestionNode(JsonNode node, String defaultPosition) {
        try {
                String rawId = node.path("id").asText("");
                String questionText = node.has("content")
                    ? node.path("content").asText("")
                    : node.path("question").asText("");

            if (questionText == null || questionText.isBlank()) {
                return false;
            }

            Integer qNum = node.has("questionNumber") ? node.path("questionNumber").asInt() : null;

            // JSON mới dùng sampleAnswer; giữ hỗ trợ format cũ để seed không bị gián đoạn.
            String answerDetail = node.path("sampleAnswer").asText("");
            if (answerDetail.isBlank() && node.has("answer")) {
                JsonNode ansNode = node.get("answer");
                if (ansNode.isObject()) {
                    answerDetail = ansNode.path("detail").asText("");
                } else {
                    answerDetail = ansNode.asText("");
                }
            }

            // Xử lý Code Examples
            String codeExamples = "[]";
            if (node.has("codeExamples") && node.get("codeExamples").isArray()) {
                codeExamples = objectMapper.writeValueAsString(node.get("codeExamples"));
            }

            String source = node.path("source").asText("");
            String originalCategory = node.path("category").asText("");
            String questionType = node.path("questionType").asText("");

            // Nhận diện công nghệ chính xác từ source URL, category hoặc nội dung
            String detectedCategory = detectCategoryFromSourceAndContent(source, originalCategory, questionText);

            // Sinh External ID duy nhất không trùng lặp giữa các bộ câu hỏi
            String extId = buildUniqueExternalId(rawId, detectedCategory, qNum, questionText);

            String tags = node.has("expectedKeywords")
                    ? node.path("expectedKeywords").asText("")
                    : node.path("tags").isArray()
                    ? objectMapper.writeValueAsString(node.path("tags"))
                    : node.path("tags").asText("");

            String targetLevel = node.path("level").asText("");
            if (targetLevel.isBlank()) {
                targetLevel = source.toLowerCase().contains("beginner") || extId.contains("intern")
                        ? "INTERN" : "FRESHER";
            }

            String targetPositions = node.path("position").asText("");
            if (targetPositions.isBlank()) {
                if (defaultPosition != null && !defaultPosition.isBlank()) {
                    targetPositions = defaultPosition;
                } else {
                    targetPositions = determineTargetPositions(detectedCategory, tags);
                }
            }

            // Tìm hoặc tạo mới bản ghi
            final String finalExtId = extId;
            InterviewQuestionBank bankEntity = questionBankRepository.findByExternalId(finalExtId)
                    .orElseGet(() -> InterviewQuestionBank.builder().externalId(finalExtId).build());

            bankEntity.setQuestion(questionText);
            bankEntity.setAnswerDetail(answerDetail);
            bankEntity.setCodeExamples(codeExamples);
            bankEntity.setCategory(detectedCategory);
            bankEntity.setTags(tags);
            bankEntity.setTargetPositions(targetPositions);
            bankEntity.setTargetLevel(targetLevel);
            bankEntity.setQuestionType(questionType.isBlank() ? "TECHNICAL" : questionType);
            bankEntity.setSource(source);

            questionBankRepository.save(bankEntity);
            return true;
        } catch (Exception e) {
            log.error(">>> [QuestionBankSeeder] Lỗi lưu câu hỏi: {}", e.getMessage());
            return false;
        }
    }

    private String detectCategoryFromSourceAndContent(String source, String originalCategory, String question) {
        if (originalCategory != null && !originalCategory.isBlank() && !originalCategory.equalsIgnoreCase("HTML") && !originalCategory.equalsIgnoreCase("Frontend")) {
            return originalCategory;
        }
        String s = (source + " " + question).toLowerCase();
        if (s.contains("/nextjs") || s.contains("next.js") || s.contains("app router") || s.contains("server component")) {
            return "Next.js";
        }
        if (s.contains("/python") || s.contains("python") || s.contains("fastapi") || s.contains("django") || s.contains("f-string")) {
            return "Python";
        }
        if (s.contains("/typescript") || s.contains("typescript") || s.contains("type alias") || s.contains("generics")) {
            return "TypeScript";
        }
        if (s.contains("/javascript") || s.contains("javascript") || s.contains("closure") || s.contains("event loop") || s.contains("promise")) {
            return "JavaScript";
        }
        if (s.contains("/css") || s.contains("css") || s.contains("cascade") || s.contains("specificity") || s.contains("flexbox")) {
            return "CSS";
        }
        if (s.contains("/html") || s.contains("html") || s.contains("semantic") || s.contains("doctype")) {
            return "HTML";
        }
        if (s.contains("react")) {
            return "React";
        }
        if (s.contains("java") || s.contains("spring")) {
            return "Java";
        }
        return "Frontend";
    }

    private String buildUniqueExternalId(String rawId, String category, Integer qNum, String questionText) {
        String prefix = category.toLowerCase().replaceAll("[^a-z0-9]", "");
        if (prefix.isBlank()) prefix = "gen";

        if (rawId != null && !rawId.isBlank()) {
            if (rawId.contains("q_")) {
                String suffix = rawId.substring(rawId.indexOf("q_"));
                return prefix + "_" + suffix;
            }
            return prefix + "_" + rawId;
        }

        if (qNum != null) {
            return String.format("%s_q_%03d", prefix, qNum);
        }

        String stableKey = UUID.nameUUIDFromBytes((category + "\n" + (questionText != null ? questionText.trim() : ""))
            .getBytes(StandardCharsets.UTF_8)).toString().replace("-", "");
        return String.format("%s_q_%s", prefix, stableKey);
    }

    private String determineTargetPositions(String category, String tags) {
        String combined = (category + " " + tags).toLowerCase();
        if (combined.contains("flutter") || combined.contains("react native") || combined.contains("android") ||
            combined.contains("ios") || combined.contains("dart") || combined.contains("kotlin") || combined.contains("swift")) {
            return "MOBILE_DEVELOPER";
        }
        if (combined.contains("c#") || combined.contains(".net") || combined.contains("asp.net") || combined.contains("c++") ||
            combined.contains("golang") || combined.contains("go ") || combined.contains("django") || combined.contains("fastapi") ||
            combined.contains("python") || combined.contains("java") || combined.contains("spring") || combined.contains("nest") ||
            combined.contains("node") || combined.contains("php") || combined.contains("sql") || combined.contains("database") ||
            combined.contains("graphql") || combined.contains("backend") || combined.contains("microservice")) {
            return "BACKEND_DEVELOPER,FULLSTACK_DEVELOPER";
        }
        if (combined.contains("html") || combined.contains("css") || combined.contains("javascript") ||
            combined.contains("typescript") || combined.contains("react") || combined.contains("next") ||
            combined.contains("vue") || combined.contains("angular") || combined.contains("frontend") || combined.contains("seo") ||
            combined.contains("performance")) {
            return "FRONTEND_DEVELOPER,FULLSTACK_DEVELOPER";
        }
        if (combined.contains("docker") || combined.contains("k8s") || combined.contains("devops") || combined.contains("ci/cd")) {
            return "DEVOPS_ENGINEER";
        }
        if (combined.contains("ai") || combined.contains("rag") || combined.contains("machine learning") || combined.contains("pytorch") || combined.contains("llm")) {
            return "AI_ENGINEER";
        }
        return "FRONTEND_DEVELOPER,FULLSTACK_DEVELOPER";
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
    public List<InterviewQuestionBank> findQuestionsForSession(String position, String level, String topic, String cvSkills, int limit) {
        List<String> skills = parseSkills(cvSkills, topic, position);
        return findQuestionsForCvBlueprintInternal(skills, position, level, limit);
    }

    @Override
    public InterviewBlueprintDto buildInterviewBlueprint(String position, String level, String topic, String cvSkills, String cvExperience, String cvMissingSkills) {
        String pos = (position != null && !position.isBlank()) ? position : "Frontend Developer";
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";

        List<String> matchedSkills = parseSkills(cvSkills, topic, pos);
        List<String> missingSkills = parseMissingSkills(cvMissingSkills);
        List<String> detectedProjects = extractProjectsFromExperience(cvExperience);

        // Chuẩn bị câu hỏi Warm-up: chỉ hỏi giới thiệu bản thân
        String warmUpContext = String.format(
                "Xin chào bạn! Rất vui được đồng hành cùng bạn trong buổi phỏng vấn vị trí %s (%s). Bạn hãy giới thiệu ngắn gọn về bản thân, quá trình học tập/kinh nghiệm lập trình và mục tiêu nghề nghiệp của bạn nhé?",
                pos, lvl
        );

        // Truy vấn danh sách câu hỏi phù hợp với các kỹ năng trong CV từ Question Bank (ưu tiên CƠ BẢN trước)
        List<InterviewQuestionBank> prioritizedQuestions = findQuestionsForCvBlueprintInternal(matchedSkills, pos, lvl, 10);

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

    private List<InterviewQuestionBank> findQuestionsForCvBlueprintInternal(List<String> skills, String position, String level, int limit) {
        String normalizedPos = normalizePositionKey(position);
        Set<UUID> addedIds = new HashSet<>();
        List<InterviewQuestionBank> result = new ArrayList<>();

        // 1. Quét theo từng kỹ năng cốt lõi trong CV, ƯU TIÊN LẤY LEVEL "CƠ BẢN" ĐẦU TIÊN
        for (String skill : skills) {
            if (skill.length() < 2) continue;
            List<InterviewQuestionBank> matched = questionBankRepository.findByPositionAndExactLevelAndSkillKeyword(normalizedPos, "CƠ BẢN", skill);
            if (matched == null || matched.isEmpty()) {
                matched = questionBankRepository.findByPositionAndSkillKeyword(normalizedPos, "CƠ BẢN", skill);
            }
            if (matched != null && !matched.isEmpty()) {
                Collections.shuffle(matched);
                for (InterviewQuestionBank q : matched) {
                    if (!addedIds.contains(q.getId())) {
                        addedIds.add(q.getId());
                        result.add(q);
                        if (result.size() >= limit) break;
                    }
                }
            }
            if (result.size() >= limit) break;
        }

        // 2. Nếu chưa đủ limit, lấy thêm các câu hỏi level "CƠ BẢN" theo đúng vị trí
        if (result.size() < limit) {
            List<InterviewQuestionBank> basics = questionBankRepository.findByPositionAndExactLevelAndSkillKeyword(normalizedPos, "CƠ BẢN", null);
            if (basics != null && !basics.isEmpty()) {
                Collections.shuffle(basics);
                for (InterviewQuestionBank q : basics) {
                    if (!addedIds.contains(q.getId())) {
                        addedIds.add(q.getId());
                        result.add(q);
                        if (result.size() >= limit) break;
                    }
                }
            }
        }

        // 3. Nếu vẫn chưa đủ, fallback lấy ngẫu nhiên theo đúng vị trí
        if (result.size() < limit) {
            List<InterviewQuestionBank> randoms = questionBankRepository.findRandomQuestionsByPosition(normalizedPos, limit * 2);
            for (InterviewQuestionBank q : randoms) {
                if (!addedIds.contains(q.getId())) {
                    addedIds.add(q.getId());
                    result.add(q);
                    if (result.size() >= limit) break;
                }
            }
        }

        // 4. Re-ranking bằng Hybrid RAG (TF-IDF Cosine + Keyword Overlap) theo ngữ cảnh CV Skills & Vị trí
        if (result.size() > 1 && skills != null && !skills.isEmpty()) {
            String ragQuery = String.join(" ", skills) + " " + normalizedPos + " " + (level != null ? level : "");
            List<RagRetriever.RagDocument<InterviewQuestionBank>> docs = new ArrayList<>(result.size());
            for (InterviewQuestionBank q : result) {
                String docText = (q.getCategory() != null ? q.getCategory() : "") + " "
                        + (q.getTags() != null ? q.getTags() : "") + " "
                        + (q.getQuestion() != null ? q.getQuestion() : "");
                docs.add(new RagRetriever.RagDocument<>(
                        q.getId() != null ? q.getId().toString() : "",
                        docText,
                        q
                ));
            }
            List<RagRetriever.ScoredDocument<InterviewQuestionBank>> ranked =
                    RagRetriever.retrieveTopK(ragQuery, docs, result.size(), 0.0);
            if (!ranked.isEmpty()) {
                List<InterviewQuestionBank> reranked = new ArrayList<>(result.size());
                Set<InterviewQuestionBank> seen = new HashSet<>();
                for (RagRetriever.ScoredDocument<InterviewQuestionBank> sd : ranked) {
                    if (seen.add(sd.payload())) {
                        reranked.add(sd.payload());
                    }
                }
                for (InterviewQuestionBank q : result) {
                    if (seen.add(q)) {
                        reranked.add(q);
                    }
                }
                return reranked;
            }
        }

        return result;
    }

    @Override
    public Optional<InterviewQuestionBank> retrieveBestGroundTruthByRag(String position, String questionText) {
        if (questionText == null || questionText.isBlank()) {
            return Optional.empty();
        }
        String normalizedPos = normalizePositionKey(position);
        List<InterviewQuestionBank> candidates = questionBankRepository.findByPositionAndExactLevelAndSkillKeyword(normalizedPos, "CƠ BẢN", null);
        List<InterviewQuestionBank> mediumCandidates = questionBankRepository.findByPositionAndExactLevelAndSkillKeyword(normalizedPos, "TRUNG BÌNH", null);

        List<InterviewQuestionBank> pool = new ArrayList<>();
        if (candidates != null) pool.addAll(candidates);
        if (mediumCandidates != null) pool.addAll(mediumCandidates);
        if (pool.isEmpty()) {
            return Optional.empty();
        }

        List<RagRetriever.RagDocument<InterviewQuestionBank>> docs = new ArrayList<>(pool.size());
        for (InterviewQuestionBank q : pool) {
            if (q.getAnswerDetail() == null || q.getAnswerDetail().isBlank()) continue;
            String docText = (q.getQuestion() != null ? q.getQuestion() : "") + " "
                    + (q.getCategory() != null ? q.getCategory() : "") + " "
                    + (q.getTags() != null ? q.getTags() : "");
            docs.add(new RagRetriever.RagDocument<>(
                    q.getId() != null ? q.getId().toString() : "",
                    docText,
                    q
            ));
        }

        List<RagRetriever.ScoredDocument<InterviewQuestionBank>> top =
                RagRetriever.retrieveTopK(questionText, docs, 1, 0.25);
        if (!top.isEmpty()) {
            return Optional.of(top.get(0).payload());
        }
        return Optional.empty();
    }

    @Override
    public InterviewQuestionBank findReplacementQuestion(String position, String targetLevel, String category, String keyword, Set<String> excludedQuestions) {
        String normalizedPos = normalizePositionKey(position);
        String searchLevel = (targetLevel != null && (targetLevel.equalsIgnoreCase("TRUNG BÌNH") || targetLevel.equalsIgnoreCase("FRESHER") || targetLevel.equalsIgnoreCase("INTERMEDIATE") || targetLevel.equalsIgnoreCase("MEDIUM")))
                ? "TRUNG BÌNH" : "CƠ BẢN";

        // 1. Tìm câu hỏi theo đúng vị trí, đúng level và category/keyword
        String kw = category != null && !category.isBlank() ? category : keyword;
        if (kw != null && !kw.isBlank()) {
            List<InterviewQuestionBank> matched = questionBankRepository.findByPositionAndExactLevelAndSkillKeyword(normalizedPos, searchLevel, kw);
            if (matched != null && !matched.isEmpty()) {
                Collections.shuffle(matched);
                for (InterviewQuestionBank q : matched) {
                    if (excludedQuestions == null || !excludedQuestions.contains(q.getQuestion())) {
                        return q;
                    }
                }
            }
        }

        // 2. Nếu không tìm thấy theo keyword, tìm theo vị trí và exact level bất kỳ
        List<InterviewQuestionBank> anyByLevel = questionBankRepository.findByPositionAndExactLevelAndSkillKeyword(normalizedPos, searchLevel, null);
        if (anyByLevel != null && !anyByLevel.isEmpty()) {
            Collections.shuffle(anyByLevel);
            for (InterviewQuestionBank q : anyByLevel) {
                if (excludedQuestions == null || !excludedQuestions.contains(q.getQuestion())) {
                    return q;
                }
            }
        }

        return null;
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
        // Tìm các dòng chứa tên dự án (Dự án: ..., Project: ..., Website ..., Hệ thống ...)
        Pattern pattern = Pattern.compile("(?i)(dự án|project|hệ thống|ứng dụng|website|xây dựng)\\s*[:\\-]?\\s*([^\n,\\.]{3,50})");
        Matcher matcher = pattern.matcher(cvExperience);

        // Danh sách từ khóa học bổng / điểm số thuần túy - tuyệt đối không coi là dự án kỹ thuật để hỏi
        Set<String> academicHonorBlacklist = Set.of(
                "học bổng", "scholarship", "khuyến khích", "sinh viên 5 tốt", "sinh viên xuất sắc",
                "khen thưởng", "gpa", "học kỳ", "kỳ học", "danh hiệu", "thành tích học tập"
        );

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
        if (question == null) return InterviewModule.FUNDAMENTALS;
        String text = (question.getQuestion() != null ? question.getQuestion() : "").toLowerCase();
        String cat = (question.getCategory() != null ? question.getCategory() : "").toLowerCase();
        String tags = (question.getTags() != null ? question.getTags() : "").toLowerCase();
        String type = (question.getQuestionType() != null ? question.getQuestionType() : "").toUpperCase();

        if (type.contains("WARM_UP")) {
            return InterviewModule.LEARNING_OWNERSHIP;
        }
        if (type.contains("BEHAVIORAL") || text.contains("làm việc nhóm") || text.contains("bất đồng") || text.contains("star")) {
            return InterviewModule.LEARNING_OWNERSHIP;
        }
        if (text.contains("viết hàm") || text.contains("cài đặt thuật toán") || text.contains("implement") || text.contains("viết code") || text.contains("viết class")) {
            return InterviewModule.CODING;
        }
        if (text.contains("đoạn code sau") || text.contains("đoạn mã sau") || text.contains("kết quả in ra") || text.contains("output") || text.contains("đọc code") || text.contains("in ra màn hình")) {
            return InterviewModule.CODE_READING;
        }
        if (text.contains("lỗi gì") || text.contains("debug") || text.contains("sửa lỗi") || text.contains("deadlock") || text.contains("memory leak") || text.contains("exception") || text.contains("sự cố") || text.contains("khắc phục") || text.contains("fix bug")) {
            return InterviewModule.DEBUGGING;
        }
        if (text.contains("unit test") || text.contains("kiểm thử") || cat.contains("test") || tags.contains("test") || text.contains("test case") || text.contains("mock") || text.contains("assert")) {
            return InterviewModule.TESTING;
        }
        if (text.contains("dự án") || text.contains("project") || text.contains("đồ án") || text.contains("thực tế bạn đã")) {
            return InterviewModule.PROJECT_EXPERIENCE;
        }
        if (text.contains("bài toán") || text.contains("tối ưu") || text.contains("độ phức tạp") || text.contains("thuật toán") || text.contains("algorithm") || text.contains("concurrency")) {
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
            Set<InterviewModule> enabledModules
    ) {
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
