package com.devready.ai.cv;

import java.util.*;

/**
 * Ngân hàng câu hỏi phỏng vấn kỹ thuật và tình huống thực tế
 */
public class QuestionBank {

    private static final Map<String, List<String>> TECH_QUESTIONS = new HashMap<>();
    private static final List<String> GENERAL_QUESTIONS = Arrays.asList(
            "Hãy giới thiệu ngắn gọn về bản thân và dự án nổi bật nhất mà bạn từng tham gia phát triển?",
            "Khi gặp một bug khó hoặc công nghệ mới chưa từng làm, quy trình tìm hiểu và giải quyết của bạn là gì?",
            "Hãy chia sẻ về một xung đột kỹ thuật khi làm việc nhóm và cách bạn đã thuyết phục đồng đội?",
            "Định hướng nâng cao chuyên môn của bạn trong 1 - 2 năm tới là gì?"
    );

    static {
        // Java
        TECH_QUESTIONS.put("java", Arrays.asList(
                "Trình bày 4 tính chất của OOP và ví dụ thực tế áp dụng trong Java?",
                "Sự khác biệt giữa Abstract Class và Interface trong Java là gì? Khi nào nên dùng loại nào?",
                "Hãy phân biệt ArrayList và LinkedList trong Java? Chúng tối ưu cho những thao tác nào?",
                "Cơ chế Garbage Collection và phân vùng bộ nhớ Stack vs Heap trong JVM hoạt động ra sao?"
        ));

        // Spring Boot
        TECH_QUESTIONS.put("spring boot", Arrays.asList(
                "Hãy giải thích khái niệm Dependency Injection (DI) và Inversion of Control (IoC) trong Spring?",
                "Các Annotation @Component, @Service, @Repository, @Controller khác nhau thế nào?",
                "Giải thích cơ chế hoạt động của Spring Security và JWT trong việc xác thực người dùng?"
        ));
        TECH_QUESTIONS.put("spring", TECH_QUESTIONS.get("spring boot"));

        // JavaScript / TypeScript
        TECH_QUESTIONS.put("javascript", Arrays.asList(
                "Hãy giải thích khái niệm Asynchronous (Bất đồng bộ) trong JS? Phân biệt Callback, Promise và Async/Await?",
                "Closure trong JavaScript là gì và ứng dụng thực tế của nó?",
                "Sự khác nhau giữa '==' và '===' trong JavaScript là gì?"
        ));
        TECH_QUESTIONS.put("typescript", Arrays.asList(
                "TypeScript mang lại những lợi ích gì so với JavaScript thuần?",
                "Phân biệt Interface và Type Alias trong TypeScript?"
        ));

        // React
        TECH_QUESTIONS.put("react", Arrays.asList(
                "React Hook là gì? Giải thích cách hoạt động của useState, useEffect và useMemo?",
                "Virtual DOM trong React hoạt động thế nào để tối ưu hóa hiệu năng render?",
                "Các chiến lược quản lý State trong ứng dụng React quy mô lớn (Zustand / Redux / Context API)?"
        ));
        TECH_QUESTIONS.put("react js", TECH_QUESTIONS.get("react"));
        TECH_QUESTIONS.put("react native", TECH_QUESTIONS.get("react"));

        // Database
        TECH_QUESTIONS.put("sql", Arrays.asList(
                "Sự khác nhau giữa các loại JOIN trong SQL (INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL JOIN)?",
                "Index trong Database là gì? Tại sao nó giúp truy vấn nhanh hơn và nhược điểm khi lạm dụng là gì?",
                "Tính chất ACID trong giao dịch (Transaction) của RDBMS có ý nghĩa gì?"
        ));
        TECH_QUESTIONS.put("mysql", TECH_QUESTIONS.get("sql"));
        TECH_QUESTIONS.put("postgresql", TECH_QUESTIONS.get("sql"));

        // Git / DevOps / Docker
        TECH_QUESTIONS.put("git", Arrays.asList(
                "Sự khác biệt giữa 'git merge' và 'git rebase' là gì?",
                "Khi xảy ra conflict mã nguồn trong Git, quy trình xử lý của bạn như thế nào?"
        ));
        TECH_QUESTIONS.put("docker", Arrays.asList(
                "Container là gì và sự khác biệt giữa Docker Container với Virtual Machine (VM)?",
                "Giải thích vai trò của Docker Compose trong việc triển khai môi trường microservices?"
        ));
    }

    public static List<String> getQuestions(Set<String> matchedSkills) {
        List<String> questions = new ArrayList<>();
        Set<String> addedQuestions = new HashSet<>();

        if (matchedSkills != null) {
            for (String skill : matchedSkills) {
                String lowerSkill = skill.toLowerCase();
                if (TECH_QUESTIONS.containsKey(lowerSkill)) {
                    List<String> techQList = TECH_QUESTIONS.get(lowerSkill);
                    for (String q : techQList) {
                        if (addedQuestions.add(q)) {
                            questions.add(q);
                            if (questions.size() >= 5) break;
                        }
                    }
                }
                if (questions.size() >= 5) break;
            }
        }

        for (String gq : GENERAL_QUESTIONS) {
            if (questions.size() >= 5) break;
            if (addedQuestions.add(gq)) {
                questions.add(gq);
            }
        }

        return questions;
    }
}
