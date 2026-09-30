package com.devready.learning.quiz.loader;

import com.devready.common.enums.Position;
import com.devready.learning.quiz.entity.Quiz;
import com.devready.learning.quiz.entity.QuizOption;
import com.devready.learning.quiz.entity.QuizQuestion;
import com.devready.learning.quiz.repository.QuizOptionRepository;
import com.devready.learning.quiz.repository.QuizQuestionRepository;
import com.devready.learning.quiz.repository.QuizRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class QuizDataLoader {

    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final QuizOptionRepository optionRepository;
    private final ObjectMapper objectMapper;

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        if (quizRepository.count() == 0) {
            log.info(">>> [QuizDataLoader] Bảng quizzes đang trống. Tiến hành nạp 375 câu hỏi trắc nghiệm từ JSON...");
            seedQuizzesFromResources();
        } else {
            log.info(">>> [QuizDataLoader] Đã có {} bộ đề Quiz trong cơ sở dữ liệu. Bỏ qua bước nạp khởi tạo.", quizRepository.count());
        }
    }

    @Transactional
    public int seedQuizzesFromResources() {
        int totalQuestionsImported = 0;
        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource[] resources = resolver.getResources("classpath*:data/quiz_questions/**/*.json");

            if (resources.length == 0) {
                log.warn(">>> [QuizDataLoader] Không tìm thấy file JSON nào trong classpath:data/quiz_questions/");
                return 0;
            }

            for (Resource res : resources) {
                String filename = res.getFilename();
                String uriStr = "";
                try {
                    uriStr = res.getURI().toString().replace('\\', '/').toUpperCase();
                } catch (Exception ignored) {}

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
            String shortAnswer = qNode.path("shortAnswer").asText("");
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
                    null,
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
        if (name.equalsIgnoreCase("HTML&CSS")) return "HTML & CSS";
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
