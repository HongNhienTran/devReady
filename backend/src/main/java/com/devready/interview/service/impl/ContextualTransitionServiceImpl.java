package com.devready.interview.service.impl;

import com.devready.interview.entity.InterviewQuestion;
import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.QuestionType;
import com.devready.interview.service.ContextualTransitionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
public class ContextualTransitionServiceImpl implements ContextualTransitionService {

    // Danh mục từ khóa kỹ thuật phổ biến để trích xuất tự nhiên từ câu trả lời
    private static final List<String> TECH_KEYWORDS = List.of(
            "redis", "kafka", "rabbitmq", "docker", "kubernetes", "k8s",
            "microservices", "microservice", "monolith", "spring boot", "spring",
            "mysql", "postgresql", "mongodb", "database", "sql", "nosql",
            "index", "indexing", "transaction", "acid", "isolation",
            "react", "vue", "angular", "nextjs", "typescript", "javascript",
            "rest api", "graphql", "grpc", "websocket", "cache", "caching",
            "thread", "multithreading", "async", "lock", "concurrency",
            "ci/cd", "jenkins", "gitlab", "github actions", "aws", "gcp",
            "clean architecture", "design pattern", "solid", "dry", "mvc",
            "jwt", "oauth2", "security", "authen", "author"
    );

    @Override
    public String generateTransition(InterviewQuestion currentQuestion,
                                      InterviewQuestion nextQuestion,
                                      String candidateAnswer,
                                      InterviewStage currentStage,
                                      boolean isCompleted) {
        // 1. Nếu buổi phỏng vấn đã kết thúc tất cả câu hỏi
        if (isCompleted || nextQuestion == null) {
            String[] wrapUpTransitions = {
                    "Cảm ơn bạn rất nhiều vì câu trả lời vừa rồi. Chúng ta đã hoàn thành tất cả các nội dung của buổi phỏng vấn hôm nay! Mình sẽ tổng hợp báo cáo đánh giá chi tiết cho bạn ngay bây giờ nhé.",
                    "Rất cảm ơn sự nhiệt tình và chia sẻ cởi mở của bạn xuyên suốt buổi phỏng vấn. Bạn đã hoàn thành trọn vẹn tất cả câu hỏi rồi! Hãy cùng xem kết quả và nhận xét chi tiết nhé.",
                    "Tuyệt vời, cảm ơn phần trình bày của bạn. Đây cũng là câu hỏi cuối cùng của phiên phỏng vấn hôm nay. Mình đang tổng hợp bảng điểm và nhận xét chi tiết dành cho bạn ngay đây."
            };
            return pickRandom(wrapUpTransitions);
        }

        QuestionType currentType = currentQuestion != null ? currentQuestion.getQuestionType() : QuestionType.TECHNICAL;
        QuestionType nextType = nextQuestion.getQuestionType();

        // 2. Chuyển pha: Từ Warm-up sang Technical Core
        if (currentType == QuestionType.WARM_UP || currentType == QuestionType.GREETING) {
            String[] warmUpToTech = {
                    "Rất vui được lắng nghe phần giới thiệu của bạn. Bây giờ chúng ta hãy cùng bước vào phần câu hỏi chuyên môn trọng tâm nhé.",
                    "Cảm ơn phần chia sẻ cởi mở vừa rồi. Để bắt đầu, chúng ta cùng trao đổi về một số kiến thức kỹ thuật nền tảng nhé.",
                    "Tuyệt vời, mình đã nắm được tổng quan về bạn. Hãy cùng bắt đầu với câu hỏi kỹ thuật đầu tiên nhé."
            };
            return pickRandom(warmUpToTech);
        }

        // 3. Chuyển pha: Từ Technical sang Situational / System Scenario
        if (nextType == QuestionType.SITUATIONAL && currentType != QuestionType.SITUATIONAL) {
            String[] toScenario = {
                    "Cảm ơn bạn, phần kiến thức nền tảng vừa rồi rất rõ ràng. Tiếp theo, mình muốn đặt bạn vào một bài toán tình huống thực tế thường gặp trong dự án nhé.",
                    "Rất tốt! Chúng ta đã đi qua các câu hỏi lý thuyết cốt lõi. Bây giờ hãy cùng chuyển sang một tình huống kiến trúc thực tế để xem cách bạn xử lý vấn đề nhé.",
                    "Cảm ơn câu trả lời của bạn. Tiếp tục nhé, mình muốn lắng nghe giải pháp của bạn cho một bài toán thực tế sau đây."
            };
            return pickRandom(toScenario);
        }

        // 4. Chuyển pha: Sang Behavioral STAR
        if (nextType == QuestionType.BEHAVIORAL && currentType != QuestionType.BEHAVIORAL) {
            String[] toBehavioral = {
                    "Cảm ơn giải pháp của bạn cho tình huống vừa rồi. Tiếp theo, mình muốn tìm hiểu thêm về kỹ năng mềm, trải nghiệm làm việc nhóm và cách xử lý áp lực của bạn...",
                    "Rất thú vị! Chúng ta cùng chuyển sang phần trao đổi về trải nghiệm thực tế và văn hóa phối hợp trong công việc nhé.",
                    "Cảm ơn bạn. Tiếp theo, mình có một câu hỏi về cách bạn xử lý các tình huống giao tiếp và cộng tác trong dự án."
            };
            return pickRandom(toBehavioral);
        }

        // 5. Nếu câu tiếp theo là câu hỏi đào sâu (Follow-up)
        if (Boolean.TRUE.equals(nextQuestion.getIsFollowUp()) || nextType == QuestionType.FOLLOW_UP) {
            String[] toFollowUp = {
                    "Cảm ơn bạn. Liên quan trực tiếp đến ý bạn vừa đề cập, mình muốn đào sâu thêm một chút nhé.",
                    "Ý tưởng của bạn rất thú vị. Hãy cùng làm rõ hơn một khía cạnh cụ thể liên quan đến câu trả lời vừa rồi nhé.",
                    "Cảm ơn chia sẻ của bạn. Mình muốn hỏi thêm bạn một chi tiết kỹ thuật mở rộng về phần này."
            };
            return pickRandom(toFollowUp);
        }

        // 6. Câu hỏi kỹ thuật tiếp theo (Technical Core)
        String detectedKeyword = extractProminentKeyword(candidateAnswer);

        // 6.1. Câu trả lời chi tiết và có từ khóa kỹ thuật nổi bật
        if (detectedKeyword != null && candidateAnswer != null && candidateAnswer.trim().length() > 60) {
            String formattedKeyword = formatKeywordDisplay(detectedKeyword);
            String[] keywordTransitions = {
                    "Cảm ơn câu trả lời của bạn, phần giải thích liên quan đến " + formattedKeyword + " vừa rồi rất mạch lạc và đúng trọng tâm. Chúng ta cùng tiếp tục nhé.",
                    "Cảm ơn bạn. Mình thấy bạn nắm khá chắc về " + formattedKeyword + ". Hãy cùng chuyển sang chủ đề tiếp theo nhé.",
                    "Rất tốt, phần phân tích có đề cập đến " + formattedKeyword + " của bạn rất thuyết phục. Bây giờ chúng ta cùng xem xét câu hỏi kế tiếp nhé."
            };
            return pickRandom(keywordTransitions);
        }

        // 6.2. Câu trả lời khá dài / đầy đủ
        if (candidateAnswer != null && candidateAnswer.trim().length() > 50) {
            String[] positiveTransitions = {
                    "Cảm ơn câu trả lời rất rõ ràng của bạn, mình thấy bạn nắm khá chắc về phần này. Chúng ta cùng tiếp tục nhé.",
                    "Cảm ơn chia sẻ của bạn. Phần giải thích vừa rồi rất mạch lạc và đúng trọng tâm. Hãy cùng chuyển sang nội dung tiếp theo nhé.",
                    "Rất tốt, cảm ơn bạn đã trình bày chi tiết. Bây giờ mình muốn cùng bạn tìm hiểu khía cạnh tiếp theo nhé.",
                    "Cảm ơn góc nhìn của bạn. Lập luận vừa rồi rất hợp lý. Chúng ta cùng bước sang câu hỏi tiếp theo nhé."
            };
            return pickRandom(positiveTransitions);
        }

        // 6.3. Câu trả lời ngắn hoặc khái quát
        String[] encouragingTransitions = {
                "Cảm ơn bạn, mình đã nắm được ý chính bạn vừa chia sẻ. Chúng ta cùng đi tiếp nhé.",
                "Cảm ơn góc nhìn của bạn. Hãy cùng đến với câu hỏi tiếp theo để cùng phân tích sâu hơn nhé.",
                "Được rồi, mình đã ghi nhận phần trả lời của bạn. Bây giờ chúng ta cùng thảo luận câu hỏi tiếp theo nhé.",
                "Cảm ơn bạn. Hãy cùng chuyển sang câu hỏi kế tiếp để tiếp tục buổi phỏng vấn nhé."
        };
        return pickRandom(encouragingTransitions);
    }

    private String extractProminentKeyword(String answerText) {
        if (answerText == null || answerText.isBlank()) return null;
        String lower = answerText.toLowerCase();

        for (String kw : TECH_KEYWORDS) {
            Pattern pattern = Pattern.compile("\\b" + Pattern.quote(kw) + "\\b", Pattern.CASE_INSENSITIVE);
            Matcher matcher = pattern.matcher(lower);
            if (matcher.find()) {
                return kw;
            }
        }
        return null;
    }

    private String formatKeywordDisplay(String keyword) {
        if (keyword == null) return "";
        return switch (keyword.toLowerCase()) {
            case "spring boot" -> "Spring Boot";
            case "spring" -> "Spring Framework";
            case "rest api" -> "REST API";
            case "ci/cd" -> "CI/CD";
            case "microservices", "microservice" -> "Microservices";
            case "jwt" -> "JWT";
            case "mysql" -> "MySQL";
            case "postgresql" -> "PostgreSQL";
            case "mongodb" -> "MongoDB";
            case "docker" -> "Docker";
            case "kubernetes", "k8s" -> "Kubernetes";
            case "redis" -> "Redis Caching";
            case "kafka" -> "Apache Kafka";
            case "rabbitmq" -> "RabbitMQ";
            case "acid" -> "tính chất ACID";
            case "solid" -> "nguyên lý SOLID";
            default -> Character.toUpperCase(keyword.charAt(0)) + keyword.substring(1);
        };
    }

    private String pickRandom(String[] array) {
        if (array == null || array.length == 0) return "Cảm ơn bạn, chúng ta cùng tiếp tục nhé.";
        int index = ThreadLocalRandom.current().nextInt(array.length);
        return array[index];
    }
}

