package com.devready.ai.cv;

import java.util.*;
import java.util.regex.Pattern;

/**
 * Trích xuất và so khớp công nghệ giữa CV và JD (Tech Stack Matcher)
 */
public class TechStackMatcher {

    private static final Set<String> TECH_DICTIONARY = new HashSet<>(Arrays.asList(
            // 1. Ngôn ngữ lập trình (Programming Languages)
            "java", "python", "javascript", "typescript", "c", "c++", "c#", "php", "ruby", "go", "golang", 
            "swift", "kotlin", "dart", "rust", "scala", "r", "html", "css", "html5", "css3", "solidity",
            
            // 2. Frameworks Backend & Nền tảng
            "spring boot", "spring", "spring framework", "spring security", "spring cloud", "hibernate", "jpa", 
            "django", "flask", "fastapi", "express", "expressjs", "laravel", "asp.net", "asp.net core", ".net core", 
            "nest js", "nestjs", "node.js", "nodejs", "graphql", "restful api", "rest api", "grpc", "websocket",

            // 3. Frameworks Frontend & Mobile
            "react js", "react", "react native", "vue js", "vue", "vuejs", "angular js", "angular", 
            "next js", "nextjs", "nuxt js", "nuxtjs", "flutter", "jquery", "bootstrap", "tailwind", "tailwind css",
            "redux", "zustand", "mobx", "pinia", "vite", "webpack", "sass", "scss",

            // 4. Databases & Caching & Search Engines
            "sql", "mysql", "postgresql", "postgres", "postgre sql", "oracle", "sql server", "sqlite", 
            "mongodb", "mongo db", "redis", "elasticsearch", "cassandra", "dynamodb", "mariadb", "neo4j",
            "firebase", "supabase", "prisma",

            // 5. Message Brokers & Event-Driven
            "kafka", "apache kafka", "rabbitmq", "activemq", "sqs", "event-driven",

            // 6. Cloud & DevOps & CI/CD
            "git", "github", "git hub", "gitlab", "docker", "docker compose", "kubernetes", "k8s", 
            "aws", "amazon web services", "azure", "gcp", "google cloud", "jenkins", "github actions", 
            "ci/cd", "cicd", "ansible", "terraform", "maven", "gradle", "linux", "nginx", "apache",

            // 7. AI, Machine Learning & Modern LLM Stack
            "machine learning", "deep learning", "ai", "artificial intelligence", "nlp", "llm", "large language model",
            "rag", "retrieval-augmented generation", "langchain", "llamaindex", "vector database", "pgvector", 
            "pinecone", "chromadb", "ollama", "gemini", "openai", "pytorch", "tensorflow", "scikit-learn", "pandas", "numpy",

            // 8. Testing, QA/QC & Agile Methodologies
            "testing", "manual test", "automation test", "selenium", "postman", "junit", "mockito", "testng", 
            "cypress", "playwright", "cucumber", "jira", "trello", "confluence", "scrum", "agile", "soapui", "jmeter"
    ));

    public static Set<String> extractTechnologies(String text) {
        Set<String> detected = new HashSet<>();
        if (text == null || text.isBlank()) return detected;
        String clean = text.toLowerCase();
        for (String tech : TECH_DICTIONARY) {
            String regex = "(?i)\\b" + Pattern.quote(tech) + "\\b";
            if (Pattern.compile(regex).matcher(clean).find()) {
                detected.add(tech);
            }
        }
        return detected;
    }

    public static class MatchResult {
        private final Set<String> matchedSkills;
        private final Set<String> missingSkills;
        private final double matchPercentage;

        public MatchResult(Set<String> matchedSkills, Set<String> missingSkills, double matchPercentage) {
            this.matchedSkills = matchedSkills;
            this.missingSkills = missingSkills;
            this.matchPercentage = matchPercentage;
        }

        public Set<String> getMatchedSkills() {
            return matchedSkills;
        }

        public Set<String> getMissingSkills() {
            return missingSkills;
        }

        public double getMatchPercentage() {
            return matchPercentage;
        }
    }

    public static MatchResult match(List<String> cvTokens, String jdText, List<String> userTechStack) {
        Set<String> jdRequiredTech = new HashSet<>();

        if (jdText != null && !jdText.trim().isEmpty()) {
            String cleanJd = jdText.toLowerCase();
            for (String tech : TECH_DICTIONARY) {
                String regex = "\\b" + Pattern.quote(tech) + "\\b";
                if (cleanJd.matches(".*" + regex + ".*")) {
                    jdRequiredTech.add(tech);
                }
            }
        }

        if (userTechStack != null) {
            for (String tech : userTechStack) {
                String cleanTech = tech.trim().toLowerCase();
                if (!cleanTech.isEmpty()) {
                    jdRequiredTech.add(cleanTech);
                }
            }
        }

        if (jdRequiredTech.isEmpty()) {
            return new MatchResult(new HashSet<>(), new HashSet<>(), 100.0);
        }

        Set<String> cvTokenSet = new HashSet<>(cvTokens);
        Set<String> matched = new HashSet<>();
        Set<String> missing = new HashSet<>();

        for (String requiredTech : jdRequiredTech) {
            if (cvTokenSet.contains(requiredTech)) {
                matched.add(requiredTech);
            } else {
                boolean found = false;
                for (String cvToken : cvTokenSet) {
                    if (cvToken.equals(requiredTech) || cvToken.contains(requiredTech) || requiredTech.contains(cvToken)) {
                        if (cvToken.length() > 3 || cvToken.equals(requiredTech)) {
                            found = true;
                            break;
                        }
                    }
                }
                if (found) {
                    matched.add(requiredTech);
                } else {
                    missing.add(requiredTech);
                }
            }
        }

        double percentage = 0.0;
        if (!jdRequiredTech.isEmpty()) {
            percentage = ((double) matched.size() / jdRequiredTech.size()) * 100.0;
        }

        return new MatchResult(matched, missing, percentage);
    }
}
