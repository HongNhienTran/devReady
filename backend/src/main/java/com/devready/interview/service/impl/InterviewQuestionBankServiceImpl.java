package com.devready.interview.service.impl;

import com.devready.interview.entity.InterviewQuestionBank;
import com.devready.interview.repository.InterviewQuestionBankRepository;
import com.devready.interview.service.InterviewQuestionBankService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.core.io.support.ResourcePatternResolver;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewQuestionBankServiceImpl implements InterviewQuestionBankService {

    private final InterviewQuestionBankRepository questionBankRepository;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public int seedQuestionsFromResources() {
        log.info(">>> [QuestionBankSeeder] Bắt đầu quét các file câu hỏi phỏng vấn trong classpath:data/interview_questions/**/*.json");
        int totalSaved = 0;
        try {
            ResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource[] resources = resolver.getResources("classpath*:data/interview_questions/**/*.json");

            if (resources.length == 0) {
                log.info(">>> [QuestionBankSeeder] Không tìm thấy file JSON nào trong thư mục data/interview_questions.");
                return 0;
            }

            for (Resource resource : resources) {
                try (InputStream is = resource.getInputStream()) {
                    String jsonContent = new String(is.readAllBytes(), StandardCharsets.UTF_8);
                    int count = importQuestionsFromJson(jsonContent);
                    log.info(">>> [QuestionBankSeeder] Đã nạp {} câu hỏi từ file: {}", count, resource.getFilename());
                    totalSaved += count;
                } catch (Exception e) {
                    log.error(">>> [QuestionBankSeeder] Lỗi khi đọc file {}: {}", resource.getFilename(), e.getMessage());
                }
            }

            log.info(">>> [QuestionBankSeeder] Hoàn thành nạp dữ liệu! Tổng cộng: {} câu hỏi phỏng vấn trong CSDL.", totalSaved);
        } catch (Exception e) {
            log.error(">>> [QuestionBankSeeder] Lỗi quét tài nguyên: {}", e.getMessage(), e);
        }
        return totalSaved;
    }

    @Override
    @Transactional
    public int importQuestionsFromJson(String jsonContent) {
        if (jsonContent == null || jsonContent.isBlank()) return 0;
        int count = 0;

        try {
            JsonNode root = objectMapper.readTree(jsonContent);
            if (root.isArray()) {
                for (JsonNode item : root) {
                    if (saveOrUpdateQuestionNode(item)) {
                        count++;
                    }
                }
            } else if (root.isObject()) {
                if (saveOrUpdateQuestionNode(root)) {
                    count++;
                }
            }
        } catch (Exception e) {
            log.error(">>> [QuestionBankSeeder] Lỗi parse JSON câu hỏi: {}", e.getMessage());
        }

        return count;
    }

    private boolean saveOrUpdateQuestionNode(JsonNode node) {
        try {
            String extId = node.path("id").asText();
            String questionText = node.path("question").asText();

            if (questionText == null || questionText.isBlank()) {
                return false;
            }

            if (extId == null || extId.isBlank()) {
                extId = "q_" + UUID.randomUUID().toString().substring(0, 8);
            }

            Integer qNum = node.has("questionNumber") ? node.path("questionNumber").asInt() : null;

            // Xử lý Answer
            String answerSummary = "";
            String answerDetail = "";
            if (node.has("answer")) {
                JsonNode ansNode = node.get("answer");
                if (ansNode.isObject()) {
                    answerSummary = ansNode.path("summary").asText("");
                    answerDetail = ansNode.path("detail").asText("");
                } else {
                    answerSummary = ansNode.asText("");
                }
            }

            // Xử lý Code Examples
            String codeExamples = "[]";
            if (node.has("codeExamples") && node.get("codeExamples").isArray()) {
                codeExamples = objectMapper.writeValueAsString(node.get("codeExamples"));
            }

            String category = node.path("category").asText("Frontend");

            // Xử lý Tags
            String tags = "[]";
            if (node.has("tags")) {
                tags = objectMapper.writeValueAsString(node.get("tags"));
            }

            String source = node.path("source").asText("");

            // Chuẩn hóa Target Level: Giới hạn nghiêm ngặt ở mức INTERN hoặc FRESHER
            String targetLevel = "FRESHER";
            if (source.toLowerCase().contains("beginner") || extId.contains("intern") || category.toLowerCase().contains("basic")) {
                targetLevel = "INTERN";
            }

            // Chuẩn hóa Target Positions
            String targetPositions = determineTargetPositions(category, tags);

            // Tìm hoặc tạo mới bản ghi
            final String finalExtId = extId;
            Optional<InterviewQuestionBank> existingOpt = questionBankRepository.findByExternalId(finalExtId);
            InterviewQuestionBank bankEntity = existingOpt.orElseGet(() -> InterviewQuestionBank.builder().externalId(finalExtId).build());

            bankEntity.setQuestionNumber(qNum);
            bankEntity.setQuestion(questionText);
            bankEntity.setAnswerSummary(answerSummary);
            bankEntity.setAnswerDetail(answerDetail);
            bankEntity.setCodeExamples(codeExamples);
            bankEntity.setCategory(category);
            bankEntity.setTags(tags);
            bankEntity.setTargetPositions(targetPositions);
            bankEntity.setTargetLevel(targetLevel);
            bankEntity.setSource(source);

            questionBankRepository.save(bankEntity);
            return true;
        } catch (Exception e) {
            log.error(">>> [QuestionBankSeeder] Lỗi lưu câu hỏi: {}", e.getMessage());
            return false;
        }
    }

    private String determineTargetPositions(String category, String tags) {
        String combined = (category + " " + tags).toLowerCase();
        if (combined.contains("html") || combined.contains("css") || combined.contains("javascript") ||
            combined.contains("react") || combined.contains("vue") || combined.contains("frontend") || combined.contains("dom")) {
            return "FRONTEND_DEVELOPER,FULLSTACK_DEVELOPER";
        }
        if (combined.contains("java") || combined.contains("spring") || combined.contains("sql") ||
            combined.contains("node") || combined.contains("backend") || combined.contains("database")) {
            return "BACKEND_DEVELOPER,FULLSTACK_DEVELOPER";
        }
        if (combined.contains("docker") || combined.contains("k8s") || combined.contains("devops") || combined.contains("ci/cd")) {
            return "DEVOPS_ENGINEER";
        }
        if (combined.contains("ai") || combined.contains("rag") || combined.contains("machine learning") || combined.contains("python")) {
            return "AI_ENGINEER";
        }
        return "FRONTEND_DEVELOPER,FULLSTACK_DEVELOPER";
    }

    @Override
    public List<InterviewQuestionBank> findQuestionsForSession(String position, String level, String topic, String cvSkills, int limit) {
        String lvl = (level != null && level.equalsIgnoreCase("INTERN")) ? "INTERN" : "FRESHER";
        String cat = null;

        if (position != null && position.toLowerCase().contains("frontend")) {
            cat = "HTML";
        } else if (topic != null && !topic.isBlank()) {
            cat = topic;
        }

        List<InterviewQuestionBank> list = questionBankRepository.findMatchingQuestions(lvl, cat);
        if (list.isEmpty()) {
            list = questionBankRepository.findRandomQuestions(limit);
        }

        Collections.shuffle(list);
        return list.size() > limit ? list.subList(0, limit) : list;
    }
}
