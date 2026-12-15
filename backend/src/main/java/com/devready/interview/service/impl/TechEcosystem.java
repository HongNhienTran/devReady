package com.devready.interview.service.impl;

import java.util.*;

/**
 * Hệ sinh thái công nghệ (ngôn ngữ + framework đi kèm) của một kỹ năng hoặc category trong Ngân hàng câu hỏi.
 * Dùng để không trộn câu hỏi của ngôn ngữ khác vào phiên: JD Java thì không hỏi Golang, NestJS, Django.
 * Category không thuộc hệ nào (SQL, GraphQL, System Design, JavaScript...) được coi là trung lập.
 */
enum TechEcosystem {
    JVM("Java", "Spring", "Spring Boot", "Spring MVC", "Spring Security", "JPA", "Hibernate", "JUnit"),
    GO("Golang", "Go"),
    NODE("Node.js", "NestJS", "Express", "Express.js"),
    PYTHON("Python", "Django", "FastAPI", "Flask"),
    DOTNET("C#", ".NET", "ASP.NET", "ASP.NET Core", "Entity Framework"),
    CPP("C++"),
    PHP("PHP", "Laravel"),
    RUBY("Ruby", "Rails", "Ruby on Rails"),
    REACT("React", "Next.js", "Redux"),
    VUE("Vue", "Vue.js", "Nuxt", "Nuxt.js"),
    ANGULAR("Angular"),
    FLUTTER("Flutter", "Dart"),
    REACT_NATIVE("React Native", "Expo"),
    ANDROID("Kotlin", "Android", "Jetpack Compose"),
    IOS("Swift", "SwiftUI", "iOS");

    private final List<String> members;

    TechEcosystem(String... members) {
        this.members = List.of(members);
    }

    /**
     * Hệ sinh thái của một tên kỹ năng/category. Khớp nguyên tên trước ("React Native" thuộc REACT_NATIVE,
     * không thuộc REACT); nếu không, chọn thành viên dài nhất xuất hiện trọn từ trong tên ("Spring Boot 3").
     */
    static Optional<TechEcosystem> of(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        String trimmed = name.trim();
        for (TechEcosystem eco : values()) {
            for (String member : eco.members) {
                if (member.equalsIgnoreCase(trimmed)) {
                    return Optional.of(eco);
                }
            }
        }
        TechEcosystem best = null;
        int bestLength = 0;
        for (TechEcosystem eco : values()) {
            for (String member : eco.members) {
                if (member.length() > bestLength && containsWholeTerm(trimmed, member)) {
                    best = eco;
                    bestLength = member.length();
                }
            }
        }
        return Optional.ofNullable(best);
    }

    /** Tập hệ sinh thái xuất hiện trong danh sách kỹ năng. */
    static Set<TechEcosystem> of(Collection<String> names) {
        Set<TechEcosystem> result = EnumSet.noneOf(TechEcosystem.class);
        if (names != null) {
            names.forEach(n -> of(n).ifPresent(result::add));
        }
        return result;
    }

    /** Tên thuộc hệ được phép, hoặc là kỹ năng trung lập. Tập rỗng nghĩa là không giới hạn. */
    static boolean isAllowed(String name, Set<TechEcosystem> allowed) {
        if (allowed == null || allowed.isEmpty()) {
            return true;
        }
        return of(name).map(allowed::contains).orElse(true);
    }

    private static boolean containsWholeTerm(String text, String term) {
        return java.util.regex.Pattern.compile(
                        "(?<![\\p{L}\\p{N}])" + java.util.regex.Pattern.quote(term) + "(?![\\p{L}\\p{N}])",
                        java.util.regex.Pattern.CASE_INSENSITIVE | java.util.regex.Pattern.UNICODE_CASE)
                .matcher(text).find();
    }
}
