package com.devready.learning.quiz.loader;

import com.devready.common.enums.Position;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizAttemptAnswerRepository;
import com.devready.learning.quiz.repository.QuizAttemptRepository;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

@Slf4j
@Component
@Order(15)
@RequiredArgsConstructor
public class QuizDataLoader implements ApplicationRunner {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;
    private final QuizAttemptRepository attemptRepository;
    private final QuizAttemptAnswerRepository attemptAnswerRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void run(ApplicationArguments args) {
        long questionCount = questionRepository.count();
        long quizCount = quizRepository.count();

        if (quizCount < 10 || questionCount < 375) {
            log.info(">>> [QuizDataLoader] Bắt đầu nạp/đồng bộ 375 câu hỏi trắc nghiệm từ các file JSON (Hiện có: {} bộ đề, {} câu hỏi)...",
                    quizCount, questionCount);
            seedQuizzesFromResources();
        } else {
            log.info(">>> [QuizDataLoader] Đã có đầy đủ {} bộ đề với {} câu hỏi trong CSDL. Bỏ qua bước nạp khởi tạo.",
                    quizCount, questionCount);
        }
    }

    @Transactional
    public int seedQuizzesFromResources() {
        int totalQuestionsImported = 0;
        try {
            List<Resource> resourceList = new ArrayList<>();

            // 1. Thử quét qua Classpath Pattern Resolver
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            try {
                Resource[] cpResources = resolver.getResources("classpath*:data/quiz_questions/**/*.json");
                if (cpResources.length > 0) {
                    for (Resource r : cpResources) {
                        if (r.exists() && r.isReadable()) {
                            resourceList.add(r);
                        }
                    }
                }
            } catch (Exception e) {
                log.warn(">>> [QuizDataLoader] Quét classpath gặp cảnh báo: {}", e.getMessage());
            }

            // 2. Fallback quét trực tiếp từ FileSystem nếu classpath chưa kịp copy
            if (resourceList.isEmpty()) {
                String[] candidateDirs = {
                        "src/main/resources/data/quiz_questions",
                        "backend/src/main/resources/data/quiz_questions",
                        "./src/main/resources/data/quiz_questions",
                        "../backend/src/main/resources/data/quiz_questions"
                };

                for (String dirPath : candidateDirs) {
                    Path p = Paths.get(dirPath);
                    if (Files.exists(p) && Files.isDirectory(p)) {
                        try (Stream<Path> walk = Files.walk(p)) {
                            List<Path> jsonFiles = walk.filter(f -> f.toString().endsWith(".json")).toList();
                            for (Path jf : jsonFiles) {
                                resourceList.add(new FileSystemResource(jf.toFile()));
                            }
                        }
                        if (!resourceList.isEmpty()) {
                            log.info(">>> [QuizDataLoader] Đã tìm thấy {} file JSON từ FileSystem tại đường dẫn: {}",
                                    resourceList.size(), dirPath);
                            break;
                        }
                    }
                }
            }

            if (resourceList.isEmpty()) {
                log.warn(">>> [QuizDataLoader] Không tìm thấy file JSON nào trong classpath hoặc thư mục data/quiz_questions/");
                return 0;
            }

            // Xóa sạch dữ liệu quiz cũ nếu đang ở trạng thái không đồng bộ
            try {
                log.info(">>> [QuizDataLoader] Làm sạch các đề thi cũ trước khi nạp mới...");
                attemptAnswerRepository.deleteAllInBatch();
                attemptRepository.deleteAllInBatch();
                optionRepository.deleteAllInBatch();
                questionRepository.deleteAllInBatch();
                quizRepository.deleteAllInBatch();
            } catch (Exception ex) {
                log.warn(">>> [QuizDataLoader] Cảnh báo khi làm sạch bảng quiz cũ: {}", ex.getMessage());
            }

            for (Resource res : resourceList) {
                String filename = res.getFilename();
                String uriStr = "";
                try {
                    uriStr = res.getURI().toString().replace('\\', '/').toUpperCase();
                } catch (Exception ignored) {
                    try {
                        uriStr = res.getFile().getAbsolutePath().replace('\\', '/').toUpperCase();
                    } catch (Exception ignored2) {}
                }

                Position position = Position.FRONTEND_DEVELOPER;
                if (uriStr.contains("/BACKEND_DEVELOPER/")) {
                    position = Position.BACKEND_DEVELOPER;
                } else if (uriStr.contains("/MOBILE_DEVELOPER/")) {
                    position = Position.MOBILE_DEVELOPER;
                }

                String topic = extractTopicFromFilename(filename);

                log.info(">>> [QuizDataLoader] Đang nạp đề Quiz: {} (Topic: {}, Vị trí: {})", filename, topic, position);
                try (InputStream is = res.getInputStream()) {
                    String jsonContent = new String(is.readAllBytes(), StandardCharsets.UTF_8);
                    int count = importQuizFromJson(jsonContent, position, topic);
                    totalQuestionsImported += count;
                    log.info(">>> [QuizDataLoader] Nạp thành công {} câu hỏi cho topic {}", count, topic);
                } catch (Exception e) {
                    log.error(">>> [QuizDataLoader] Lỗi khi nạp file {}: {}", filename, e.getMessage(), e);
                }
            }

            log.info(">>> [QuizDataLoader] Hoàn tất nạp {} câu hỏi trắc nghiệm vào cơ sở dữ liệu.", totalQuestionsImported);
        } catch (Exception e) {
            log.error(">>> [QuizDataLoader] Quá trình nạp câu hỏi trắc nghiệm gặp sự cố: {}", e.getMessage(), e);
        }

        return totalQuestionsImported;
    }

    @Transactional
    public int importQuizFromJson(String jsonContent, Position position, String topic) {
        int imported = 0;
        try {
            JsonNode root = objectMapper.readTree(jsonContent);

            // Nạp phần "beginner"
            if (root.has("beginner") && root.get("beginner").isArray()) {
                JsonNode beginnerNodes = root.get("beginner");
                if (!beginnerNodes.isEmpty()) {
                    imported += createQuizSet(beginnerNodes, position, topic, "BEGINNER", "Cơ bản", 15);
                }
            }

            // Nạp phần "intermediate"
            if (root.has("intermediate") && root.get("intermediate").isArray()) {
                JsonNode intermediateNodes = root.get("intermediate");
                if (!intermediateNodes.isEmpty()) {
                    imported += createQuizSet(intermediateNodes, position, topic, "INTERMEDIATE", "Nâng cao", 45);
                }
            }

        } catch (Exception e) {
            log.error(">>> [QuizDataLoader] Lỗi parse JSON cho topic {}: {}", topic, e.getMessage(), e);
        }

        return imported;
    }

    private int createQuizSet(JsonNode questionNodes, Position position, String topic, String level, String levelLabel, int durationMinutes) {
        int questionCount = questionNodes.size();
        String title = String.format("Trắc nghiệm %s - %s (%d câu)", topic, levelLabel, questionCount);

        Quiz quiz = new Quiz(
                null,
                title,
                topic,
                level,
                position,
                durationMinutes,
                questionCount,
                true
        );
        quiz = quizRepository.save(quiz);

        int orderIdx = 1;
        for (JsonNode qNode : questionNodes) {
            String stem = qNode.path("stem").asText("");
            String shortAnswer = qNode.has("answerSummary") ? qNode.path("answerSummary").asText("") : qNode.path("shortAnswer").asText("");
            String referencesUrl = "";
            if (qNode.has("references")) {
                referencesUrl = qNode.get("references").toString();
            }

            // Trích xuất code snippet nếu có
            String codeSnippet = extractCodeSnippet(stem);

            QuizQuestion question = new QuizQuestion(
                    null,
                    quiz.getId(),
                    stem,
                    codeSnippet,
                    shortAnswer,
                    referencesUrl,
                    orderIdx++
            );
            question = questionRepository.save(question);

            // Nạp các options
            JsonNode optionsNode = qNode.path("options");
            if (optionsNode.isArray()) {
                int optIdx = 1;
                List<QuizOption> optionsToSave = new ArrayList<>();
                for (JsonNode optNode : optionsNode) {
                    String optText = optNode.path("text").asText("");
                    boolean isCorrect = optNode.path("correct").asBoolean(false);
                    String rationale = optNode.path("rationale").asText("");

                    QuizOption option = new QuizOption(
                            null,
                            question.getId(),
                            optText,
                            isCorrect,
                            optIdx++,
                            rationale
                    );
                    optionsToSave.add(option);
                }
                optionRepository.saveAll(optionsToSave);
            }
        }

        return questionCount;
    }

    private String extractTopicFromFilename(String filename) {
        if (filename == null) return "Chung";
        String name = filename.replace(".json", "");
        if (name.equalsIgnoreCase("HTML&CSS") || name.equalsIgnoreCase("HTML_CSS")) return "HTML & CSS";
        if (name.equalsIgnoreCase("JavaScript")) return "JavaScript";
        if (name.equalsIgnoreCase("TypeScript")) return "TypeScript";
        if (name.equalsIgnoreCase("React")) return "React";
        if (name.equalsIgnoreCase("Next.js") || name.equalsIgnoreCase("Nextjs")) return "Next.js";
        return name;
    }

    private String extractCodeSnippet(String stem) {
        if (stem == null) return null;
        int start = stem.indexOf("```");
        if (start >= 0) {
            int end = stem.indexOf("```", start + 3);
            if (end > start) {
                return stem.substring(start, end + 3);
            }
        }
        return null;
    }
}
